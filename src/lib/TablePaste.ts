import type { Key } from 'react'
import type { EditableTableColumn } from './EditableTable.tsx'
import type { TableCellRange } from './TableRange.ts'

export type PasteOutcome = { error?: string; count: number }

// Excel and Sheets quote embedded line breaks, tabs and double quotes.
function parseTsv(input: string) {
  if (input.length > 1_000_000) return
  const rows: string[][] = []
  const text = input.replace(/\r\n?/g, '\n').replace(/\n$/, '')
  let row: string[] = [],
    value = '',
    quoted = false,
    start = true,
    count = 0
  for (let i = 0; i <= text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') value += c
      else if (text[i + 1] === '"') {
        value += '"'
        i++
      } else quoted = false
    } else if (c === '"' && start) {
      quoted = true
      start = false
    } else if (c === '\t' || c === '\n' || i === text.length) {
      if (++count > 10000) return
      row.push(value)
      if (c !== '\t') {
        rows.push(row)
        row = []
      }
      value = ''
      start = true
    } else {
      value += c
      start = false
    }
  }
  if (!quoted && rows.every((r) => r.length === rows[0].length)) return rows
}

export function pasteTableCells<T>(
  rows: readonly T[],
  columns: readonly EditableTableColumn<T>[],
  rowKey: (row: T) => Key,
  range: TableCellRange,
  text: string,
): PasteOutcome & { rows?: T[] } {
  const matrix = parseTsv(text)
  if (!matrix) return { count: 0, error: '请粘贴规则的表格数据，一次最多 10,000 格。' }
  const { rowKeys, columnKeys, rowStart } = range
  const height = matrix.length,
    width = matrix[0].length
  const single = height === 1 && width === 1
  if (!single && (height !== rowKeys.length || width !== columnKeys.length))
    return { count: 0, error: '粘贴范围超出表格或与选区尺寸不符。' }
  if (rowKeys.length * columnKeys.length > 10000) return { count: 0, error: '一次最多粘贴 10,000 格。' }
  const byId = new Map(rows.map((r) => [rowKey(r), r]))
  const byKey = new Map(columns.map((c) => [c.key, c]))
  const pending = new Map<Key, T>()
  const errors: string[] = []
  rowKeys.forEach((id, y) => {
    const row = byId.get(id)
    if (!row) {
      errors.push('数据已变化，请重新选择')
      return
    }
    const patch: Record<string, string | number> = Object.create(null)
    const checks: (() => void)[] = []
    columnKeys.forEach((key, x) => {
      const col = byKey.get(key)
      const title = typeof col?.title === 'string' ? col.title : key
      const label = '第 ' + (rowStart + y + 1) + ' 行「' + title + '」'
      const raw = single ? matrix[0][0] : matrix[y][x]
      const original = row[key as keyof T]
      if (
        !col ||
        !(typeof col.editable === 'function' ? col.editable(row) : col.editable) ||
        !Object.hasOwn(row, key) ||
        (typeof original !== 'string' && typeof original !== 'number')
      ) {
        errors.push(label + '只读')
        return
      }
      const numeric = typeof original === 'number'
      if (numeric && (!raw.trim() || !Number.isFinite(Number(raw)))) {
        errors.push(label + '请输入有效数字')
        return
      }
      patch[key] = numeric ? Number(raw) : raw
      if (col.validate)
        checks.push(() => {
          const issue = col.validate?.(raw, candidate)
          if (issue) errors.push(label + issue)
        })
    })
    // Cross-column rules must see the entire candidate row, never a partially edited row.
    const candidate = { ...row, ...patch }
    for (const check of checks) check()
    pending.set(id, candidate)
  })
  if (errors.length)
    return {
      count: 0,
      error:
        errors.slice(0, 3).join('；') +
        (errors.length > 3 ? ' 等 ' + errors.length + ' 处问题' : '') +
        '，未写入任何数据。',
    }
  const keys = new Set<Key>()
  const next = rows.map((row) => pending.get(rowKey(row)) ?? row)
  for (const row of next) {
    const id = rowKey(row)
    if (keys.has(id)) return { count: 0, error: '粘贴后行标识重复，未写入任何数据。' }
    keys.add(id)
  }
  return { rows: next, count: rowKeys.length * columnKeys.length }
}

export function pasteSize(text: string) {
  const cells = parseTsv(text)
  return cells && { width: cells[0].length, height: cells.length }
}
