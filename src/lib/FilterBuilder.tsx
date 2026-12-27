import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import {
  Braces,
  CalendarDays,
  ChevronDown,
  Hash,
  ListFilter,
  ListPlus,
  Plus,
  Trash2,
  Type,
  X,
} from 'lucide-react'
import { NamedViews, type ViewManager } from './NamedViews.tsx'
import { DatePicker } from './DatePicker.tsx'
import { useFlow } from './Layout.tsx'
import { Segmented } from './Segmented.tsx'
import { Select } from './Select.tsx'
import { TagInput } from './TagInput.tsx'
import {
  filterLimits,
  filterOperators,
  isFilterRuleComplete,
  parseFilterGroup,
  isFilterReference,
  type FilterEnvironment,
  type FilterField,
  type FilterGroup,
  type FilterOperator,
  type FilterRule,
} from './filterRules.ts'

export type FilterBuilderProps = Pick<
  ComponentPropsWithoutRef<'div'>,
  'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  fields: readonly FilterField[]
  value?: FilterGroup
  defaultValue?: FilterGroup
  onChange?: (value: FilterGroup) => void
  disabled?: boolean
  maxDepth?: number
  variables?: FilterEnvironment['variables']
  viewManager?: ViewManager<FilterGroup>
}

const labels: Record<FilterOperator, string> = {
  eq: '等于',
  ne: '不等于',
  contains: '包含',
  notContains: '不包含',
  startsWith: '开头是',
  endsWith: '结尾是',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  between: '介于',
  in: '属于任一',
  notIn: '不属于',
  empty: '为空',
  notEmpty: '不为空',
}
const dates = { ...labels, gt: '晚于', gte: '不早于', lt: '早于', lte: '不晚于' }
const icons = { text: Type, number: Hash, date: CalendarDays, enum: ListFilter }
const logicOptions = [
  { value: 'and', label: '且' },
  { value: 'or', label: '或' },
] as const

function createRule(field: FilterField): FilterRule {
  return { field: field.key, operator: filterOperators(field.type)[0], value: '' }
}

function changeOperator(rule: FilterRule, operator: FilterOperator): FilterRule {
  const { field, value } = rule
  if (operator === 'empty' || operator === 'notEmpty') return { field, operator }
  if (isFilterReference(value) && !['between', 'in', 'notIn'].includes(operator))
    return { field, operator, value }
  const first = (Array.isArray(value) ? value[0] : isFilterReference(value) ? '' : value) ?? ''
  if (operator === 'between') return { field, operator, value: [first, ''] }
  if (operator === 'in' || operator === 'notIn')
    return { field, operator, value: Array.isArray(value) ? value : first === '' ? [] : [first] }
  return { field, operator, value: first }
}

type RuleProps = {
  variables?: FilterEnvironment['variables']
  fields: readonly FilterField[]
  disabled?: boolean
  rule: FilterRule
  label: string
  update: (rule: FilterRule) => void
  remove: () => void
}

function FilterValue({
  field,
  rule,
  label,
  hintId,
  disabled,
  update,
}: Pick<RuleProps, 'rule' | 'label' | 'disabled' | 'update'> & {
  field: FilterField
  hintId?: string
}) {
  const { operator, value } = rule
  const options = field.options
  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  const list = Array.isArray(value) ? value.map(String) : []
  const set = (next: FilterRule['value']) => update({ ...rule, value: next })
  const name = label + ' · ' + field.label
  const common = { 'aria-label': name + '的值', 'aria-describedby': hintId, disabled }
  if (operator === 'empty' || operator === 'notEmpty')
    return <span className="yuani-filter-unary">无需填写值</span>
  if (operator === 'in' || operator === 'notIn') {
    const multi = { ...common, value: list, onChange: set, maxCount: filterLimits.values }
    return options?.length ? (
      <Select mode="multiple" {...multi} options={options} placeholder="可选择多项" />
    ) : (
      <TagInput {...multi} maxLength={filterLimits.length} placeholder="输入后按回车" />
    )
  }
  if (field.type === 'date')
    return operator === 'between' ? (
      <DatePicker
        {...common}
        type="daterange"
        value={list[0] && list[1] ? [list[0], list[1]] : null}
        onChange={(range) => set(range ?? [])}
      />
    ) : (
      <DatePicker {...common} value={text} onChange={set} />
    )
  if (field.type === 'enum' && options?.length)
    return (
      <Select {...common} value={text} onChange={(e) => set(e.currentTarget.value)}>
        <option value="">请选择</option>
        {options.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Select>
    )
  if (operator === 'between')
    return (
      <span className="yuani-filter-range">
        <input
          className="yuani-input"
          disabled={disabled}
          aria-label={name + '下限'}
          aria-describedby={hintId}
          inputMode="decimal"
          maxLength={filterLimits.length}
          placeholder="下限"
          value={list[0] ?? ''}
          onChange={(e) => set([e.currentTarget.value, list[1] ?? ''])}
        />
        <span aria-hidden>至</span>
        <input
          className="yuani-input"
          disabled={disabled}
          aria-label={name + '上限'}
          aria-describedby={hintId}
          inputMode="decimal"
          maxLength={filterLimits.length}
          placeholder="上限"
          value={list[1] ?? ''}
          onChange={(e) => set([list[0] ?? '', e.currentTarget.value])}
        />
      </span>
    )
  return (
    <input
      {...common}
      className="yuani-input"
      inputMode={field.type === 'number' ? 'decimal' : 'text'}
      maxLength={filterLimits.length}
      placeholder={field.type === 'number' ? '输入数值' : '输入筛选值'}
      value={text}
      onChange={(e) => set(e.currentTarget.value)}
    />
  )
}

function RelativeDays({
  days,
  disabled,
  label,
  onChange,
}: {
  days: number
  disabled?: boolean
  label: string
  onChange: (n: number) => void
}) {
  const [draft, write] = useState(String(days))
  useLayoutEffect(() => {
    write(String(days))
  }, [days])
  return (
    <label className="yuani-filter-relative">
      <span>今天</span>
      <input
        aria-label={label + '偏移天数'}
        disabled={disabled}
        className="yuani-input"
        value={draft}
        maxLength={6}
        onChange={(event) => {
          const next = event.currentTarget.value
          if (!/^[+-]?\d*$/.test(next) || Math.abs(Number(next)) > 36500) return
          write(next)
          if (/\d/.test(next)) onChange(Number(next))
        }}
        onBlur={() => write(String(days))}
      />
      <span>天</span>
    </label>
  )
}

function Comparison(props: Omit<RuleProps, 'remove'> & { field: FilterField; hintId?: string }) {
  const { field, rule, fields, label, disabled, variables, update } = props
  const { operator, value } = rule
  const fixed = <FilterValue {...props} />
  if (['empty', 'notEmpty', 'between', 'in', 'notIn'].includes(operator)) return fixed
  const peers = fields.filter((item) => item.key !== field.key && item.type === field.type)
  const available = Object.keys(variables ?? {}).filter((variable) =>
    isFilterRuleComplete({ ...rule, value: { variable } }, fields, { variables }),
  )
  const ref = isFilterReference(value) ? value : undefined
  if (!peers.length && !available.length && field.type !== 'date' && !ref) return fixed
  const source = !ref ? 'literal' : 'field' in ref ? 'field' : 'variable' in ref ? 'variable' : 'relative'
  function set(next: FilterRule['value']) {
    update({ ...rule, value: next })
  }
  return (
    <div className="yuani-filter-reference">
      <Select
        aria-label={label + '比较方式'}
        value={source}
        disabled={disabled}
        onChange={(e) => {
          const next = e.currentTarget.value
          if (next === 'field') set({ field: peers[0].key })
          else if (next === 'variable') set({ variable: available[0] })
          else if (next === 'relative') set({ relative: -7 })
          else set('')
        }}
      >
        <option value="literal">固定值</option>
        {(peers.length > 0 || source === 'field') && (
          <option value="field" disabled={!peers.length}>
            对比字段
          </option>
        )}
        {(available.length > 0 || source === 'variable') && (
          <option value="variable" disabled={!available.length}>
            动态变量
          </option>
        )}
        {field.type === 'date' && <option value="relative">相对日期</option>}
      </Select>
      <div key={source}>
        {!ref ? (
          fixed
        ) : 'field' in ref ? (
          <Select
            aria-label={label + '对比字段'}
            value={ref.field}
            disabled={disabled}
            onChange={(e) => set({ field: e.currentTarget.value })}
          >
            {peers.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </Select>
        ) : 'variable' in ref ? (
          <Select
            aria-label={label + '动态变量'}
            value={ref.variable}
            disabled={disabled}
            onChange={(e) => set({ variable: e.currentTarget.value })}
          >
            {available.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        ) : (
          <RelativeDays
            label={label}
            days={ref.relative}
            disabled={disabled}
            onChange={(relative) => set({ relative })}
          />
        )}
      </div>
    </div>
  )
}

function Condition({ fields, rule, label, disabled, update, remove, variables }: RuleProps) {
  const hintId = useId()
  const field = fields.find((item) => item.key === rule.field)
  const names = field?.type === 'date' ? dates : labels
  const ops = field ? filterOperators(field.type) : []
  const Icon = field && icons[field.type]
  const draft = !isFilterRuleComplete(rule, fields, { variables })
  const hint = !field
    ? '请重新选择字段'
    : !ops.includes(rule.operator)
      ? '请重新选择运算符'
      : isFilterReference(rule.value)
        ? '请重新选择可用的对比值'
        : rule.operator === 'between' && field.type === 'number'
          ? '请填写有效区间，下限不能大于上限'
          : field.type === 'number'
            ? '请填写有效数值'
            : '请补全筛选值'
  return (
    <div className="yuani-filter-rule" role="group" aria-label={label}>
      <Select
        aria-label={label + '字段'}
        value={rule.field}
        disabled={disabled}
        leading={Icon && <Icon size={15} aria-hidden />}
        onChange={(e) => update(createRule(fields.find((item) => item.key === e.currentTarget.value)!))}
      >
        {!field && (
          <option value={rule.field} disabled>
            请选择字段
          </option>
        )}
        {fields.map((item) => (
          <option value={item.key} key={item.key}>
            {item.label}
          </option>
        ))}
      </Select>
      <Select
        aria-label={label + '运算符'}
        value={rule.operator}
        disabled={disabled || !field}
        onChange={(e) => update(changeOperator(rule, e.currentTarget.value as FilterOperator))}
      >
        {!ops.includes(rule.operator) && (
          <option disabled value={rule.operator}>
            请选择
          </option>
        )}
        {ops.map((op) => (
          <option value={op} key={op}>
            {names[op]}
          </option>
        ))}
      </Select>
      <div className="yuani-filter-value" key={rule.field + '-' + rule.operator}>
        {field && ops.includes(rule.operator) && (
          <Comparison
            fields={fields}
            variables={variables}
            field={field}
            rule={rule}
            label={label}
            hintId={draft ? hintId : undefined}
            disabled={disabled}
            update={update}
          />
        )}
      </div>
      <button
        className="yuani-filter-action"
        type="button"
        disabled={disabled}
        aria-label={'删除' + label}
        title="删除条件"
        data-remove=""
        onClick={remove}
      >
        <X size={16} aria-hidden />
      </button>
      {draft && (
        <div role="status" id={hintId} className="yuani-filter-hint">
          {hint}，此条件暂不生效。
        </div>
      )}
    </div>
  )
}

type BranchProps = {
  variables?: FilterEnvironment['variables']
  group: FilterGroup
  fields: readonly FilterField[]
  path: string
  depth: number
  maxDepth: number
  remaining: number
  disabled?: boolean
  update: (group: FilterGroup) => void
  remove?: () => void
}

function FilterBranch({
  variables,
  group,
  fields,
  path,
  depth,
  maxDepth,
  remaining,
  disabled,
  update,
  remove,
}: BranchProps) {
  const { rules, logic } = group
  const [collapsed, collapse] = useState(false)
  const flow = useFlow(true)
  const focusIndex = useRef<number | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  // A controlled parent can clone or proxy every edit. Keep keys separate
  // from rule identity so a keystroke never remounts its input.
  const keys = useRef<number[]>([])
  const sequence = useRef(0)
  function keyAt(index: number) {
    return (keys.current[index] ??= ++sequence.current)
  }
  useLayoutEffect(() => {
    const index = focusIndex.current
    if (index === null) return
    focusIndex.current = null
    const child = flow.current?.children[index]
    const target = child?.querySelector<HTMLElement>('[role="combobox"]') ?? addButton.current
    target?.focus()
  }, [rules])
  function replace(index: number, item: FilterRule | FilterGroup) {
    update({ ...group, rules: rules.map((child, i) => (i === index ? item : child)) })
  }
  function drop(index: number) {
    focusIndex.current = Math.min(index, rules.length - 2)
    keys.current.splice(index, 1)
    update({ ...group, rules: rules.filter((_, i) => i !== index) })
  }
  function add(nested: boolean) {
    const field =
      fields.find((item) => !rules.some((child) => 'field' in child && child.field === item.key)) ?? fields[0]
    const rule = createRule(field)
    const next: FilterRule | FilterGroup = nested
      ? { logic: logic === 'and' ? 'or' : 'and', rules: [rule] }
      : rule
    focusIndex.current = rules.length
    update({ ...group, rules: [...rules, next] })
  }
  const name = path ? '条件组 ' + path : '全部条件'
  return (
    <div className="yuani-filter-branch" data-logic={logic} role="group" aria-label={name}>
      <div className="yuani-filter-head">
        {remove && (
          <button
            type="button"
            className="yuani-filter-action"
            data-fold=""
            aria-label={(collapsed ? '展开' : '收起') + name}
            aria-expanded={!collapsed}
            onClick={() => collapse(!collapsed)}
          >
            <ChevronDown size={16} aria-hidden />
          </button>
        )}
        <Segmented
          aria-label={name + '的逻辑'}
          options={logicOptions}
          value={logic}
          disabled={disabled}
          onChange={(next) => update({ ...group, logic: next === 'and' ? 'and' : 'or' })}
        />
        <span className="yuani-filter-summary">
          {logic === 'and' ? '满足全部' : '满足任一'} · {rules.length} 项
        </span>
        {remove ? (
          <button
            type="button"
            className="yuani-filter-action"
            disabled={disabled}
            aria-label={'删除' + name}
            title="删除条件组"
            data-remove=""
            onClick={remove}
          >
            <Trash2 size={15} aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            className="yuani-filter-action"
            disabled={disabled || !rules.length}
            data-remove=""
            onClick={() => {
              focusIndex.current = -1
              update({ logic, rules: [] })
            }}
          >
            <Trash2 size={14} aria-hidden />
            清空
          </button>
        )}
      </div>
      <div className="yuani-filter-fold" inert={collapsed}>
        <div>
          <div ref={flow} className="yuani-filter-list">
            {rules.map((item, index) => {
              const address = path ? path + '.' + (index + 1) : String(index + 1)
              return (
                <div key={keyAt(index)} className="yuani-filter-item">
                  {'rules' in item ? (
                    <FilterBranch
                      variables={variables}
                      group={item}
                      fields={fields}
                      path={address}
                      depth={depth + 1}
                      maxDepth={maxDepth}
                      remaining={remaining}
                      disabled={disabled}
                      update={(next) => replace(index, next)}
                      remove={() => drop(index)}
                    />
                  ) : (
                    <Condition
                      variables={variables}
                      rule={item}
                      fields={fields}
                      label={'条件 ' + address}
                      disabled={disabled}
                      update={(next) => replace(index, next)}
                      remove={() => drop(index)}
                    />
                  )}
                </div>
              )
            })}
            {!rules.length && (
              <div className="yuani-filter-empty">{remove ? '空组暂不生效' : '暂无条件，显示全部记录'}</div>
            )}
            <div className="yuani-filter-actions">
              <button
                ref={addButton}
                type="button"
                className="yuani-filter-action"
                disabled={disabled || remaining < 1}
                onClick={() => add(false)}
              >
                <Plus size={16} aria-hidden />
                添加条件
              </button>
              {depth < maxDepth && (
                <button
                  type="button"
                  className="yuani-filter-action"
                  disabled={disabled || remaining < 2}
                  onClick={() => add(true)}
                >
                  <ListPlus size={16} aria-hidden />
                  添加条件组
                </button>
              )}
              {remaining < 1 && <span role="status">已达 {filterLimits.nodes} 项上限</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function size(group: FilterGroup): number {
  return group.rules.reduce((count, item) => count + 1 + ('rules' in item ? size(item) : 0), 0)
}

export function FilterBuilder({
  variables,
  viewManager,
  fields,
  value,
  defaultValue,
  onChange,
  maxDepth = filterLimits.depth,
  disabled,
  className,
  ...props
}: FilterBuilderProps) {
  const [local, setLocal] = useState<FilterGroup>(defaultValue ?? { logic: 'and', rules: [] })
  const group = value ?? local
  const initial = useRef(group)
  function update(next: FilterGroup) {
    if (disabled) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  return (
    <div
      role="group"
      aria-label="筛选条件"
      {...props}
      className={['yuani-filter-builder', className].filter(Boolean).join(' ')}
    >
      {viewManager && fields.length > 0 && (
        <div style={{ marginBottom: 10 }}>
          <NamedViews
            manager={viewManager}
            disabled={disabled}
            read={() => parseFilterGroup(group, fields, { variables })}
            apply={(saved) => update(parseFilterGroup(saved, fields, { variables }))}
            reset={() => update(initial.current)}
          />
        </div>
      )}
      {fields.length ? (
        <FilterBranch
          variables={variables}
          group={group}
          fields={fields}
          path=""
          depth={1}
          maxDepth={Math.max(1, Math.min(filterLimits.depth, Math.trunc(maxDepth)))}
          remaining={filterLimits.nodes - size(group)}
          disabled={disabled}
          update={update}
        />
      ) : (
        <div className="yuani-filter-empty">
          <Braces size={16} aria-hidden />
          暂无可筛选的字段
        </div>
      )}
    </div>
  )
}
