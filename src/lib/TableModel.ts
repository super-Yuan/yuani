import type { TableColumn, TableFilters } from './RegularTable.tsx'

export type SortOrder = { key: string; direction: 'ascending' | 'descending' }

// Use a stable partition so newly added columns still appear inside their pinned region.
export function arrangeColumns<T>(columns: readonly TableColumn<T>[], order: readonly string[]) {
  const byKey = new Map(columns.map((column) => [column.key, column]))
  const ordered: TableColumn<T>[] = []
  for (const key of order) {
    const column = byKey.get(key)
    if (column) ordered.push(column)
    byKey.delete(key)
  }
  ordered.push(...byKey.values())
  const rank = { left: -1, right: 1 }
  return ordered.sort((a, b) => (a.fixed ? rank[a.fixed] : 0) - (b.fixed ? rank[b.fixed] : 0))
}

export function columnGroups<T>(columns: readonly TableColumn<T>[]) {
  const groups: { start: number; end: number }[] = []
  columns.forEach(({ group, fixed }, index) => {
    const previous = groups.at(-1)
    if (
      group &&
      previous &&
      columns[previous.start].group === group &&
      columns[previous.start].fixed === fixed
    )
      previous.end = index
    else groups.push({ start: index, end: index })
  })
  return groups
}

export function tableView<T>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
  filters: TableFilters,
  order?: SortOrder | readonly SortOrder[],
) {
  let visible = rows
  for (const { key, filter } of columns) {
    if (!filter || !Object.hasOwn(filters, key) || !filters[key]?.length) continue
    const values = new Set(filters[key])
    visible = visible.filter((row) => values.has(filter(row)))
  }
  const orders = order ? ('key' in order ? [order] : order) : []
  const comparators = orders.flatMap(({ key, direction }) => {
    const compare = columns.find((col) => col.key === key)?.sort
    return compare ? [direction === 'descending' ? (a: T, b: T) => compare(b, a) : compare] : []
  })
  if (!comparators.length) return visible
  return [...visible].sort((a, b) => {
    for (const compare of comparators) {
      const difference = compare(a, b)
      if (difference) return difference
    }
    return 0
  })
}

// HTML places cells in source order. Track the first free row per column to omit
// covered cells automatically, including when filters shorten a merged region.
export function cellSpans<T>(rows: readonly T[], columns: readonly TableColumn<T>[]) {
  const freeAt = columns.map(() => 0)
  return (y: number, x: number) => {
    if (freeAt[x] > y) return null
    const column = columns[x]
    const span = column.span?.(rows[y], y, rows)
    if (!span) return {}
    const rowSpan = Math.max(1, Math.min(rows.length - y, Math.trunc(span.rowSpan || 1)))
    let colSpan = 1
    while (colSpan < Math.trunc(span.colSpan || 1) && x + colSpan < columns.length) {
      if (freeAt[x + colSpan] > y || columns[x + colSpan].fixed !== column.fixed) break
      colSpan++
    }
    freeAt.fill(y + rowSpan, x, x + colSpan)
    return { rowSpan, colSpan }
  }
}

export function widthRange<T>(column: TableColumn<T>) {
  const min = Math.max(40, column.minWidth ?? 88)
  const max = Math.max(min, column.maxWidth ?? 960)
  return { min, max, clamp: (width: number) => Math.max(min, Math.min(max, Math.round(width))) }
}
