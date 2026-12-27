import { datePart, earliest, iso, latest, parse as parseDay } from './dateValues.ts'
import { numberOf } from './tabular.ts'

export type FilterField = {
  key: string
  label: string
  type: 'text' | 'number' | 'date' | 'enum'
  options?: readonly string[]
}

const equality = ['eq', 'ne'] as const
const presence = ['empty', 'notEmpty'] as const
const ordered = [...equality, 'gt', 'gte', 'lt', 'lte', 'between', ...presence] as const
const operators = {
  text: ['contains', 'notContains', ...equality, 'startsWith', 'endsWith', ...presence],
  number: ordered,
  date: ordered,
  enum: [...equality, 'in', 'notIn', ...presence],
} as const

export type FilterOperator = (typeof operators)[FilterField['type']][number]
export type FilterReference = { field: string } | { relative: number } | { variable: string }
export type FilterEnvironment = { variables?: Readonly<Record<string, string | number>>; today?: string }
export type FilterRule = {
  field: string
  operator: FilterOperator
  value?: string | number | readonly (string | number)[] | FilterReference
}
export type FilterGroup = {
  logic: 'and' | 'or'
  rules: readonly (FilterRule | FilterGroup)[]
}
export const filterLimits = { depth: 4, nodes: 64, values: 256, length: 16384 } as const

export function filterOperators(type: FilterField['type']): readonly FilterOperator[] {
  return operators[type]
}

// The editor may hold a partial decimal or half of a range. Only complete
// operands are eligible for matching and serialization.
function operand(field: FilterField, raw: unknown) {
  if (typeof raw === 'number' && field.type === 'number') return numberOf(String(raw)) ?? undefined
  if (typeof raw !== 'string' || raw.length > filterLimits.length || !raw.trim()) return
  switch (field.type) {
    case 'text':
      return raw.trim().toLowerCase()
    case 'number':
      return numberOf(raw) ?? undefined
    case 'date':
      return parseDay(raw) === undefined ? undefined : raw
    case 'enum':
      return !field.options?.length || field.options.includes(raw) ? raw : undefined
  }
}

function operands({ operator, value }: FilterRule, field: FilterField) {
  if (!filterOperators(field.type).includes(operator)) return
  if (operator === 'empty' || operator === 'notEmpty') return value === undefined ? [] : undefined
  if (operator === 'between') {
    if (!Array.isArray(value) || value.length !== 2) return
    const low = operand(field, value[0])
    const high = operand(field, value[1])
    if (low !== undefined && high !== undefined && low <= high) return [low, high]
    return
  }
  if (operator === 'in' || operator === 'notIn') {
    if (!Array.isArray(value) || !value.length || value.length > filterLimits.values) return
    const options = new Set<string>()
    for (const item of value) {
      const choice = operand(field, item)
      if (typeof choice !== 'string' || options.has(choice)) return
      options.add(choice)
    }
    return Array.from(options)
  }
  const single = operand(field, value)
  return single === undefined ? undefined : [single]
}

export function isFilterReference(value: unknown): value is FilterReference {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Reflect.ownKeys(value)
  if (keys.length !== 1) return false
  const key = keys[0]
  const prop = Object.getOwnPropertyDescriptor(value, key)
  if (!prop?.enumerable || !('value' in prop)) return false
  if (key === 'relative') return Number.isInteger(prop.value) && Math.abs(prop.value) <= 36500
  return (key === 'variable' || key === 'field') && typeof prop.value === 'string' && !!prop.value.trim()
}

export function filterToday(date = new Date()) {
  return [
    date.getFullYear().toString().padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function resolve(
  rule: FilterRule,
  field: FilterField,
  fields: readonly FilterField[],
  env: FilterEnvironment,
) {
  const { value, operator } = rule
  if (!isFilterReference(value)) return operands(rule, field)
  if (
    !filterOperators(field.type).includes(operator) ||
    ['empty', 'notEmpty', 'between', 'in', 'notIn'].includes(operator)
  )
    return
  if ('field' in value) {
    if (
      value.field !== field.key &&
      fields.some((item) => item.key === value.field && item.type === field.type)
    )
      return value
    return
  }
  if ('relative' in value) {
    if (field.type !== 'date') return
    const start = parseDay(env.today ?? filterToday())
    if (start === undefined || start + value.relative < earliest || start + value.relative > latest) return
    return [iso(start + value.relative)]
  }
  const variable = env.variables && Object.getOwnPropertyDescriptor(env.variables, value.variable)
  if (variable && 'value' in variable) return operands({ ...rule, value: variable.value }, field)
}

export function isFilterRuleComplete(
  rule: FilterRule,
  fields: readonly FilterField[],
  env: FilterEnvironment = {},
) {
  const field = fields.find((item) => item.key === rule.field)
  return !!field && resolve(rule, field, fields, env) !== undefined
}

function object(input: unknown): Record<string, unknown> {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(input)) ||
    Reflect.ownKeys(input).some((key) => {
      const prop = Object.getOwnPropertyDescriptor(input, key)
      return typeof key !== 'string' || !prop?.enumerable || !('value' in prop)
    })
  )
    throw Error('筛选条件需要 JSON 对象。')
  return input as Record<string, unknown>
}

function exact(input: Record<string, unknown>, keys: string[]) {
  if (Object.keys(input).length !== keys.length || keys.some((key) => !Object.hasOwn(input, key)))
    throw Error('筛选条件仅接受这些属性：' + keys.join('、') + '。')
}

/** Check untrusted JSON before applying saved or generated rules. An empty root clears the filter. */
export function parseFilterGroup(
  input: unknown,
  fields: readonly FilterField[],
  env: FilterEnvironment = {},
): FilterGroup {
  const byKey = new Map(fields.map((field) => [field.key, field]))
  if (byKey.size !== fields.length) throw Error('筛选字段的 key 不能重复。')
  let remaining: number = filterLimits.nodes
  function group(data: Record<string, unknown>, depth: number): FilterGroup {
    if (depth > filterLimits.depth) throw Error('条件组最多嵌套 ' + filterLimits.depth + ' 层。')
    exact(data, ['logic', 'rules'])
    const { logic, rules } = data
    if (logic !== 'and' && logic !== 'or') throw Error('条件组 logic 必须为 and 或 or。')
    if (!Array.isArray(rules) || (!rules.length && depth > 1)) throw Error('子组需包含至少一个条件。')
    remaining -= rules.length
    if (remaining < 0) throw Error('筛选条件与子组合计最多 ' + filterLimits.nodes + ' 项。')
    const children = Array.from(rules, (item): FilterGroup | FilterRule => {
      const entry = object(item)
      if (Object.hasOwn(entry, 'rules')) return group(entry, depth + 1)
      const { field, operator, value } = entry
      const target = typeof field === 'string' && byKey.get(field)
      if (!target) throw Error('筛选条件包含未知字段。')
      const op = filterOperators(target.type).find((name) => name === operator)
      if (!op) throw Error('「' + target.label + '」不支持此运算符。')
      const unary = op === 'empty' || op === 'notEmpty'
      exact(entry, unary ? ['field', 'operator'] : ['field', 'operator', 'value'])
      const rule: FilterRule = { field: target.key, operator: op }
      if (!unary) rule.value = value as FilterRule['value']
      if (!unary && value && typeof value === 'object' && !Array.isArray(value)) {
        const reference = object(value)
        if (!isFilterReference(reference)) throw Error('请检查字段、变量或相对日期。')
        rule.value = { ...reference }
      }
      if (!resolve(rule, target, fields, env)) throw Error('请检查「' + target.label + '」的筛选值或区间。')
      if (Array.isArray(value)) rule.value = [...value]
      return rule
    })
    return { logic, rules: children }
  }
  return group(object(input), 1)
}

type Predicate = (row: Record<string, unknown>) => boolean

function predicate(
  rule: FilterRule,
  field: FilterField,
  fields: readonly FilterField[],
  env: FilterEnvironment,
): Predicate | undefined {
  const values = resolve(rule, field, fields, env)
  if (!values) return
  const target = 'field' in values ? values.field : undefined
  const literals = Array.isArray(values) ? values : []
  const [constant, last] = literals
  const { key, type } = field
  const { operator } = rule
  const choices = operator === 'in' || operator === 'notIn' ? new Set(literals) : undefined
  return (row) => {
    const raw = Object.hasOwn(row, key) ? row[key] : undefined
    const text = raw == null ? '' : String(raw)
    const blank = !text.trim()
    if (operator === 'empty') return blank
    if (operator === 'notEmpty') return !blank
    if (blank) return false
    if (choices) return choices.has(text) === (operator === 'in')
    const normalize = (text: string) =>
      !text.trim()
        ? null
        : type === 'number'
          ? numberOf(text)
          : type === 'date'
            ? datePart(text, 'date') || null
            : type === 'text'
              ? text.trim().toLowerCase()
              : text
    const actual = normalize(text)
    const first = target ? normalize(Object.hasOwn(row, target) ? String(row[target] ?? '') : '') : constant
    if (actual == null || first == null) return false
    switch (operator) {
      case 'eq':
        return actual === first
      case 'ne':
        return actual !== first
      case 'gt':
        return actual > first
      case 'gte':
        return actual >= first
      case 'lt':
        return actual < first
      case 'lte':
        return actual <= first
      case 'between':
        return actual >= first && actual <= last
      case 'contains':
        return String(actual).includes(String(first))
      case 'notContains':
        return !String(actual).includes(String(first))
      case 'startsWith':
        return String(actual).startsWith(String(first))
      case 'endsWith':
        return String(actual).endsWith(String(first))
      default:
        return false
    }
  }
}

/** Compile once per edit. Empty subgroups are neutral even inside an OR. */
export function compileFilter(
  group: FilterGroup,
  fields: readonly FilterField[],
  env: FilterEnvironment = {},
): Predicate {
  const byKey = new Map(fields.map((field) => [field.key, field]))
  function compile(branch: FilterGroup): Predicate | undefined {
    const tests: Predicate[] = []
    for (const item of branch.rules) {
      const field = 'field' in item && byKey.get(item.field)
      const test = 'rules' in item ? compile(item) : field && predicate(item, field, fields, env)
      if (test) tests.push(test)
    }
    if (!tests.length) return
    return branch.logic === 'and'
      ? (row) => tests.every((test) => test(row))
      : (row) => tests.some((test) => test(row))
  }
  return compile(group) ?? (() => true)
}

export function matchesFilter(
  row: Record<string, unknown>,
  group: FilterGroup,
  fields: readonly FilterField[],
  env: FilterEnvironment = {},
) {
  return compileFilter(group, fields, env)(row)
}
