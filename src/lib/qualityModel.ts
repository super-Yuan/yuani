import { datasetLimits, numberOf, type Dataset } from './tabular.ts'

export type MappingType = 'text' | 'number' | 'date' | 'boolean'
export type MappingTarget = {
  name: string
  aliases?: readonly string[]
  type?: MappingType
  required?: boolean
}
export type FieldMapping = { source: string; target: string; type: MappingType }
export type MappingPreset = { name: string; mapping: readonly FieldMapping[] }
export type MappingError = { target: string; message: string; rowIndex?: number }
export type QualityRule = {
  column: string
  required?: boolean
  unique?: boolean
  format?: 'email' | 'phone' | 'date' | 'number'
  min?: number
  max?: number
  fill?: string
}
export type QualityIssue = {
  rowIndex: number
  column: string
  kind: 'missing' | 'duplicate' | 'format' | 'outlier'
  value: string
  message: string
  severity: 'warning' | 'error'
  suggestion?: string
  duplicateOf?: number
}
export type QualityChange = {
  rowIndex: number
  column: string
  before: string
  after: string
  remove?: boolean
}

export const mappingLabels: Record<MappingType, string> = {
  text: '文本',
  number: '数值',
  date: '日期',
  boolean: '布尔值',
}
const amountNames = ['金额', '总额', '金额元', 'amount', 'total']
const receivableNames = ['应收金额', '应收款', 'amountdue', 'amountreceivable', 'receivableamount']
const groups = [
  ['邮箱', '邮件地址', '电子邮件', '电子邮箱', 'email', 'emailaddress'],
  ['电话', '手机', '联系电话', '手机号', '手机号码', 'mobile', 'phone', 'phonenumber', 'tel'],
  ['姓名', '名字', '联系人', '姓名全称', 'fullname', 'name', 'contactname'],
  ['客户名称', '客户', 'client', 'customer', 'company', 'customername'],
  ['订单编号', '订单号', 'orderno', 'orderid'],
  ['商品名', '商品名称', '产品名称', 'product', 'productname'],
  ['部门', '部门名称', 'dept', 'department', 'departmentname'],
  ['单价', '单价元', 'unitprice', 'price'],
  ['折扣率', 'discountrate'],
  ['编号', '序号', 'id', 'code'],
  ['日期', 'date'],
  amountNames,
  receivableNames,
  ['数量', '件数', 'qty', 'quantity'],
  ['地址', '联系地址', 'address'],
  ['状态', 'status'],
]
function key(text: string) {
  return text
    .trim()
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[\s_\-()（）]/gu, '')
}
function inferType(data: Dataset, name: string): MappingType {
  if (
    /(?:编号|编码|序号|电话|手机|卡号|账号|邮编|工号|学号|年份|月份|id$|code$|zip$|phone$|mobile$|tel$)/i.test(
      name,
    )
  )
    return 'text'
  const index = data.columns.indexOf(name)
  if (data.numericColumns.includes(name) && !data.rows.some((row) => /^0\d/.test(row[index]?.trim())))
    return 'number'
  return 'text'
}
export function mappingTargets(data: Dataset): MappingTarget[] {
  return data.columns.map((name) => ({ name, type: inferType(data, name) }))
}

// Precedence matters: reserve exact matches before aliases, never guess between equal candidates.
export function autoMapping(
  data: Dataset,
  targets: readonly MappingTarget[] = mappingTargets(data),
): FieldMapping[] {
  const result = targets.map(
    (target) => ({ source: '', target: target.name, type: target.type ?? 'text' }) as FieldMapping,
  )
  const used = new Set<string>()
  // Accept a generic "amount" for receivables only when no other amount competes on either side.
  const isAmount = (name: string) => amountNames.includes(key(name)) || receivableNames.includes(key(name))
  const soleAmount =
    targets.filter((t) => isAmount(t.name)).length === 1 && data.columns.filter(isAmount).length === 1
  for (let rank = 0; rank < 4; rank++) {
    const claims = new Map<string, number[]>()
    targets.forEach((target, index) => {
      if (result[index].source) return
      const goal = key(target.name)
      const group = groups.find((g) => g.includes(goal))
      const aliases = target.aliases?.map(key)
      const candidates = data.columns.filter((c) => {
        if (used.has(c)) return false
        if (rank === 0) return c === target.name
        if (rank === 1) return key(c) === goal
        if (rank === 2) return aliases?.includes(key(c))
        if (soleAmount && goal === '应收金额' && key(c) === 'amount') return true
        return group?.includes(key(c))
      })
      if (candidates.length !== 1) return
      const source = candidates[0]
      claims.set(source, [...(claims.get(source) ?? []), index])
    })
    for (const [source, indexes] of claims) {
      if (indexes.length !== 1) continue
      const index = indexes[0]
      result[index] = {
        source,
        target: targets[index].name,
        type: targets[index].type ?? inferType(data, source),
      }
      used.add(source)
    }
  }
  return result
}

function asDate(value: string) {
  const match = /^(\d{4})([-/.年])(\d{1,2})([-/.月])(\d{1,2})(日?)$/.exec(value)
  if (!match) return null
  if (match[2] === '年' ? match[4] !== '月' : match[2] !== match[4] || match[6]) return null
  const year = Number(match[1]),
    month = Number(match[3]),
    day = Number(match[5])
  if (!year || month < 1 || month > 12 || day < 1) return null
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  if (day > [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]) return null
  return [match[1], match[3].padStart(2, '0'), match[5].padStart(2, '0')].join('-')
}
export function convertField(raw: string, type: MappingType): string | null {
  if (type === 'text') return raw
  const value = raw.trim().normalize('NFKC')
  if (!value) return ''
  if (type === 'number') {
    const number = numberOf(value.replace(/^[¥$€£]\s*/, ''))
    return number === null ? null : String(number)
  }
  if (type === 'date') return asDate(value)
  if (type === 'boolean') {
    if (/^(?:true|yes|y|1|是|启用|开启)$/i.test(value)) return 'true'
    if (/^(?:false|no|n|0|否|停用|关闭)$/i.test(value)) return 'false'
  }
  return null
}

export function mapDataset(
  data: Dataset,
  targets: readonly MappingTarget[],
  mapping: readonly FieldMapping[],
  unmapped: 'empty' | 'preserve' = 'empty',
) {
  const columns = targets.map((t) => t.name.trim())
  const issues: MappingError[] = []
  const plan = targets.map((target, i) => {
    const matches = mapping.filter((m) => m.target === target.name)
    const m = matches[0]
    const type = m?.type ?? target.type ?? 'text'
    const source = m?.source ?? ''
    const index = source ? data.columns.indexOf(source) : -1
    function fail(message: string) {
      issues.push({ target: target.name, message })
    }
    if (!columns[i] || columns[i].length > 120 || /[\u0000-\u001f]/.test(columns[i])) fail('目标列名称无效')
    if (
      matches.length > 1 ||
      columns.some(
        (c, j) => j !== i && c.normalize('NFKC').toLowerCase() === columns[i].normalize('NFKC').toLowerCase(),
      )
    )
      fail('目标列重复')
    if (!Object.hasOwn(mappingLabels, type)) fail('不支持此转换类型')
    if (!source && target.required) fail('必填字段尚未关联')
    if (source && index === -1) fail('源列已不存在')
    if (source && mapping.some((other) => other.target !== target.name && other.source === source))
      fail('该源列被重复使用')
    const keep =
      !source && !target.required && unmapped === 'preserve' ? data.columns.indexOf(columns[i]) : -1
    return { index, type, keep }
  })
  if (!plan.some((p) => p.index >= 0)) issues.push({ target: '', message: '至少关联一个源列' })
  for (const m of mapping)
    if (!targets.some((t) => t.name === m.target)) issues.push({ target: m.target, message: '未知目标列' })
  const tooLarge =
    columns.length > datasetLimits.columns ||
    columns.length * data.rows.length > datasetLimits.cells ||
    data.rows.length > datasetLimits.rows
  if (tooLarge) issues.push({ target: '', message: '映射结果超出表格容量' })
  const failures = new Map<number, { rowIndex: number; count: number }>()
  const rows = tooLarge
    ? []
    : data.rows.map((row, rowIndex) =>
        plan.map(({ index, type, keep }, i) => {
          if (keep >= 0) return row[keep] ?? ''
          if (index < 0) return ''
          const raw = row[index] ?? ''
          const converted = convertField(raw, type)
          if (converted !== null) return converted
          const failure = failures.get(i)
          if (failure) failure.count++
          else failures.set(i, { rowIndex, count: 1 })
          // Keep the original cell visible in invalid previews. Never replace a failed conversion with empty text.
          return raw
        }),
      )
  for (const [i, failed] of failures) {
    issues.push({
      target: targets[i].name,
      rowIndex: failed.rowIndex,
      message:
        '第 ' +
        (failed.rowIndex + 1) +
        ' 行起共 ' +
        failed.count +
        ' 项无法转换为' +
        mappingLabels[plan[i].type],
    })
  }
  const numericColumns = columns.filter((column, i) =>
    plan[i].keep >= 0
      ? data.numericColumns.includes(column)
      : plan[i].type === 'number' && !failures.has(i) && rows.some((row) => !!row[i]),
  )
  const dataset: Dataset = { columns, rows, numericColumns }
  const preserved = columns.filter((_, i) => plan[i].keep >= 0)
  return {
    dataset,
    issues,
    preserved,
    errors: issues.map((e) => (e.target ? '「' + e.target + '」' : '') + e.message),
  }
}

function canonical(value: string, format: QualityRule['format']): string | null {
  if (!format) return value
  const text = value.normalize('NFKC').trim()
  if (format === 'date' || format === 'number') return convertField(text, format)
  if (format === 'email') return /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/.test(text) ? text : null
  if (format === 'phone') {
    const digits = text.replace(/[\s()-]/g, '')
    return /^\+?[0-9]{7,15}$/.test(digits) ? digits : null
  }
  return value
}
function bounds(values: number[]) {
  if (values.length < 5) return
  values.sort((a, b) => a - b)
  const lower = values[Math.floor((values.length - 1) * 0.25)],
    upper = values[Math.ceil((values.length - 1) * 0.75)]
  const margin = 1.5 * (upper - lower)
  return { min: lower - margin, max: upper + margin }
}
function inferredRules(data: Dataset): QualityRule[] {
  return data.columns.map((column) => {
    const unique = /(编号|编码|工号|学号|订单号|^id$|[_ ]id$)/i.test(column)
    const format = /邮箱|邮件|e-?mail/i.test(column)
      ? 'email'
      : /手机|电话|phone|mobile/i.test(column)
        ? 'phone'
        : /日期|date$/i.test(column)
          ? 'date'
          : !unique && inferType(data, column) === 'number'
            ? 'number'
            : undefined
    return { column, required: true, unique, format }
  })
}
function outOfRange(number: number, rule: Pick<QualityRule, 'min' | 'max'>) {
  return (rule.min !== undefined && number < rule.min) || (rule.max !== undefined && number > rule.max)
}
export function inspectQuality(data: Dataset, rules?: readonly QualityRule[]): QualityIssue[] {
  const issues: QualityIssue[] = []
  const severity = rules ? 'error' : 'warning'
  for (const rule of rules ?? inferredRules(data)) {
    const { column, required, unique, fill } = rule
    const index = data.columns.indexOf(column)
    if (index < 0) continue
    const format = rule.format ?? (rule.min !== undefined || rule.max !== undefined ? 'number' : undefined)
    const seen = new Map<string, number>()
    const limit =
      !rules && format === 'number'
        ? bounds(
            data.rows.flatMap((row) => {
              const value = numberOf(row[index] ?? '')
              return value === null ? [] : [value]
            }),
          )
        : rule
    data.rows.forEach((row, rowIndex) => {
      const value = row[index] ?? ''
      const base = { rowIndex, column, severity, value } as const
      const trimmed = value.trim()
      if (!trimmed) {
        if (required) {
          const initial = fill?.trim() ? canonical(fill, format) : null
          const suggestion =
            initial && (!limit || !outOfRange(Number(initial), limit)) && !unique ? initial : undefined
          issues.push({ ...base, kind: 'missing', message: '必填值为空', suggestion })
        }
        return
      }
      const converted = canonical(value, format)
      if (unique) {
        const duplicateKey = (converted ?? trimmed).normalize('NFKC').trim().toLowerCase()
        const previous = seen.get(duplicateKey)
        if (previous !== undefined)
          issues.push({
            ...base,
            kind: 'duplicate',
            message: '与第 ' + (previous + 1) + ' 行重复',
            duplicateOf: previous,
          })
        else seen.set(duplicateKey, rowIndex)
      }
      const number = converted !== null && format === 'number' ? numberOf(converted) : null
      if (number !== null && limit && outOfRange(number, limit)) {
        const minimum = limit.min,
          maximum = limit.max
        const suggestion = rules
          ? String(Math.min(maximum ?? Infinity, Math.max(minimum ?? -Infinity, number)))
          : undefined
        const message = !rules
          ? '超出常见数值范围'
          : minimum !== undefined && number < minimum
            ? '低于下限 ' + minimum
            : '高于上限 ' + maximum
        issues.push({ ...base, kind: 'outlier', message, suggestion })
      } else if (
        format &&
        (converted === null || (converted !== value && (format !== 'number' || numberOf(value) === null)))
      ) {
        const label = { date: '日期', number: '数值', email: '邮箱', phone: '电话' }[format]
        issues.push({
          ...base,
          kind: 'format',
          message: label + '格式' + (converted === null ? '无效' : '需统一'),
          suggestion: converted ?? undefined,
        })
      }
    })
  }
  // Without a business key a repeated row is only a warning. Do not infer uniqueness of arbitrary columns.
  if (!rules && data.columns.length) {
    const seen = new Map<string, number>()
    const already = new Set(issues.filter((i) => i.kind === 'duplicate').map((i) => i.rowIndex))
    data.rows.forEach((row, rowIndex) => {
      const signature = JSON.stringify(row)
      const previous = seen.get(signature)
      if (previous === undefined) seen.set(signature, rowIndex)
      else if (!already.has(rowIndex))
        issues.push({
          rowIndex,
          column: data.columns[0],
          kind: 'duplicate',
          message: '整行与第 ' + (previous + 1) + ' 行相同',
          value: row[0],
          duplicateOf: previous,
          severity,
        })
    })
  }
  return issues.sort((a, b) => a.rowIndex - b.rowIndex)
}

// A duplicate key can identify two distinct records. Only exact repeats of an earlier row are removable.
function exactRepeats(data: Dataset) {
  const seen = new Set<string>()
  const repeats = new Set<number>()
  data.rows.forEach((row, i) => {
    const signature = JSON.stringify(row)
    if (seen.has(signature)) repeats.add(i)
    else seen.add(signature)
  })
  return repeats
}

export function qualityRepairs(data: Dataset, issues: readonly QualityIssue[], preserveRows = true) {
  const changes: QualityChange[] = []
  const removals = new Set<number>()
  const duplicates =
    !preserveRows && issues.some((issue) => issue.kind === 'duplicate') ? exactRepeats(data) : undefined
  const touched = new Set<string>()
  for (const issue of issues) {
    const { rowIndex, column, value, suggestion } = issue
    const row = data.rows[rowIndex]
    const index = data.columns.indexOf(column)
    if (!row || index < 0 || row[index] !== value) continue
    if (issue.kind === 'duplicate' && duplicates?.has(rowIndex) && !removals.has(rowIndex)) {
      removals.add(rowIndex)
      changes.push({ rowIndex, column, before: value, after: '', remove: true })
    }
    if (suggestion === undefined || suggestion === value) continue
    const cell = rowIndex + '-' + index
    if (touched.has(cell)) continue
    touched.add(cell)
    changes.push({ rowIndex, column, before: value, after: suggestion })
  }
  return changes.filter((c) => c.remove || !removals.has(c.rowIndex))
}

export function applyQualityChanges(
  data: Dataset,
  changes: readonly QualityChange[],
  preserveRows = true,
  rules?: readonly QualityRule[],
): Dataset {
  const duplicates = !preserveRows && changes.some((change) => change.remove) ? exactRepeats(data) : undefined
  const rows = data.rows.map((row) => [...row])
  const removals = new Set<number>()
  for (const change of changes) {
    const { rowIndex, column, before, after, remove } = change
    const index = data.columns.indexOf(column)
    if (index < 0 || !rows[rowIndex] || data.rows[rowIndex][index] !== before)
      throw Error('数据已更新，请重新预览。')
    if (remove) {
      if (preserveRows) throw Error('当前模式不允许删行。')
      if (!duplicates?.has(rowIndex)) throw Error('仅可移除整行相同的重复记录。')
      removals.add(rowIndex)
    } else {
      if (after.length > datasetLimits.field || after.includes('\0'))
        throw Error('修复值超出字段长度或包含非法字符。')
      rows[rowIndex][index] = after
    }
  }
  const next = rows.filter((_, i) => !removals.has(i))
  const numericColumns = data.columns.filter((column, i) => {
    if (
      !data.numericColumns.includes(column) &&
      !rules?.some(
        (rule) =>
          rule.column === column &&
          (rule.format === 'number' || rule.min !== undefined || rule.max !== undefined),
      )
    )
      return false
    let found = false
    for (const row of next)
      if (row[i]?.trim()) {
        if (/^[+-]?0\d/.test(row[i].trim()) || numberOf(row[i]) === null) return false
        found = true
      }
    return found
  })
  return { columns: [...data.columns], rows: next, numericColumns }
}
