import { numberOf, type Dataset } from './tabular.ts'

export type ChangeItem = {
  id: string
  label: string
  field: string
  before: string
  after: string
  current?: string
  reason?: string
}
export type Decision = 'applied' | 'rejected'
type Status = Decision | 'pending' | 'conflict' | 'matched' | 'invalid'
export function reviewChanges(items: readonly ChangeItem[], decisions: ReadonlyMap<string, Decision>) {
  const ids = new Set<string>()
  const duplicates = new Set<string>()
  for (const item of items) {
    if (ids.has(item.id)) duplicates.add(item.id)
    ids.add(item.id)
  }
  return items.map((item, index) => {
    const key = JSON.stringify([item.id, item.field, item.before, item.after])
    const choice = decisions.get(key)
    const current = item.current ?? (choice === 'applied' ? item.after : item.before)
    const state: Status =
      !item.id.trim() || !item.field.trim() || duplicates.has(item.id)
        ? 'invalid'
        : choice === 'applied'
          ? current === item.after
            ? 'applied'
            : 'conflict'
          : choice === 'rejected'
            ? 'rejected'
            : current === item.after
              ? 'matched'
              : current === item.before
                ? 'pending'
                : 'conflict'
    return { item, key, state, current, index }
  })
}

export type ViewBlock = {
  type: 'metric' | 'chart' | 'table' | 'form' | 'action'
  title: string
  id?: string
  field?: string
  value?: string
  columns?: readonly string[]
}
export type ViewEvent = { id: string; index: number; values: Record<string, string> }
export type ArtifactVersion = {
  id: string
  title: string
  content: string
  format?: 'text' | 'markdown' | 'json' | 'code'
  note?: string
}

const reserved = new Set(['__proto__', 'prototype', 'constructor'])
const kinds = new Set(['metric', 'chart', 'table', 'form', 'action'])
const props = new Set(['id', 'type', 'title', 'field', 'value', 'columns'])
const usable = (name: string) => !reserved.has(name)
export function designView(data: Dataset, blocks?: readonly ViewBlock[]) {
  const names = data.columns.filter(usable)
  const firstMetric = data.numericColumns.find((n) => names.includes(n))
  const firstGroup = names.find((n) => !data.numericColumns.includes(n))
  const defaults: ViewBlock[] = [
    { type: 'metric', title: firstMetric ? firstMetric + '合计' : '记录数', value: firstMetric },
    ...(firstGroup
      ? [{ type: 'chart' as const, title: '按' + firstGroup + '分组', field: firstGroup, value: firstMetric }]
      : []),
    { type: 'table', title: '记录明细' },
  ]
  const source = blocks ?? defaults
  if (!Array.isArray(source) || source.length > 12) throw Error('视图配置需为数组，最多 12 个区块。')
  const seen = new Set<string>()
  return source.map((block: ViewBlock, index) => {
    if (
      !block ||
      typeof block !== 'object' ||
      !kinds.has(block.type) ||
      Object.keys(block).some((k) => !props.has(k))
    )
      throw Error('第 ' + (index + 1) + ' 个区块包含不支持的类型或属性。')
    const id = block.id === undefined ? 'v' + (index + 1) : block.id
    if (typeof id !== 'string' || !id.trim() || id.length > 80 || reserved.has(id) || seen.has(id))
      throw Error('区块标识必须有效且不重复。')
    seen.add(id)
    if (typeof block.title !== 'string' || !block.title.trim() || block.title.length > 120)
      throw Error('请提供 1 至 120 个字符的区块标题。')
    const columns = block.columns ?? (block.type === 'form' ? [] : names)
    const metric = block.value ?? (block.type === 'metric' ? block.field : undefined)
    if (
      !Array.isArray(columns) ||
      columns.length > 80 ||
      new Set(columns).size !== columns.length ||
      columns.some((n) => !names.includes(n)) ||
      (block.field !== undefined && !names.includes(block.field)) ||
      (block.value !== undefined && !names.includes(block.value))
    )
      throw Error('请检查列名，不能包含重复列或未授权字段。')
    if (block.type === 'chart' && !block.field) throw Error('分组图需要指定 field。')
    if (
      (block.type === 'metric' || block.type === 'chart') &&
      metric &&
      !data.numericColumns.includes(metric)
    )
      throw Error('合计字段必须是数值列。')
    if (block.type === 'form' && (!columns.length || columns.length > 12))
      throw Error('表单需要明确指定 1 至 12 个编辑字段。')
    if (block.type === 'table' && !columns.length) throw Error('表格至少需要一个公开字段。')
    return { ...block, id, columns, metric }
  })
}

export function groupedValues(data: Dataset, field: string, value?: string) {
  const group = data.columns.indexOf(field),
    measure = value ? data.columns.indexOf(value) : -1
  const totals = new Map<string, { key: string; total: number; first: number; count: number }>()
  data.rows.forEach((row, i) => {
    const key = row[group]
    const item = totals.get(key) ?? { key, total: 0, first: i, count: 0 }
    item.count++
    item.total += measure < 0 ? 1 : (numberOf(row[measure]) ?? 0)
    totals.set(key, item)
  })
  return Array.from(totals.values()).sort((a, b) => b.total - a.total)
}
export function aggregateRows(data: Dataset, indexes: readonly number[], metric?: string) {
  if (!metric) return indexes.length
  const col = data.columns.indexOf(metric)
  return indexes.reduce((sum, i) => sum + (numberOf(data.rows[i][col]) ?? 0), 0)
}
export function versionFile(item: ArtifactVersion) {
  const clean = item.title
    .replace(/[\\/:*?"<>|\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '_')
    .trim()
    .slice(0, 92)
  const base = clean.replace(/^\.+|[. ]+$/g, '') || '生成物'
  const format = item.format === 'json' ? 'json' : item.format === 'markdown' ? 'md' : 'txt'
  return base + '.' + format
}
export function formatArtifact(item: ArtifactVersion) {
  if (item.format !== 'json') return { preview: item.content, invalid: false }
  try {
    return { preview: JSON.stringify(JSON.parse(item.content), null, 2), invalid: false }
  } catch {
    return { preview: item.content, invalid: true }
  }
}
