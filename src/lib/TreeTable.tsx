import { useState, useRef, type KeyboardEvent, type Key } from 'react'
import { ChevronDown, ChevronUp, ChevronRight } from 'lucide-react'
import { useFlow } from './Layout.tsx'
import type { BaseTableProps } from './RegularTable.tsx'

export type TreeTableProps<T> = BaseTableProps<T> & {
  getChildren?: (row: T) => readonly T[] | undefined
  rowLabel?: (row: T) => string
  expandedKeys?: readonly Key[]
  defaultExpandedKeys?: readonly Key[]
  onExpandedChange?: (keys: Key[]) => void
}

type Order = { key: string; direction: 'ascending' | 'descending' }
type Entry<T> = { row: T; key: Key; parent?: Key; depth: number; branch: boolean; open: boolean }

function childrenOf<T>(row: T) {
  const nodes = (row as { children?: readonly T[] })?.children
  return Array.isArray(nodes) ? (nodes as readonly T[]) : undefined
}

export function TreeTable<T>({
  rows,
  columns,
  rowKey,
  getChildren = childrenOf,
  rowLabel,
  expandedKeys,
  defaultExpandedKeys = [],
  onExpandedChange,
  className,
  density = 'regular',
  empty = '暂无数据',
  ...props
}: TreeTableProps<T>) {
  const [local, update] = useState(defaultExpandedKeys)
  const [order, sort] = useState<Order>()
  const expanded = new Set(expandedKeys ?? local)
  const compare = order && columns.find((c) => c.key === order.key)?.sort
  const byKey = useRef(new Map<Key, HTMLElement>())
  const body = useFlow<HTMLTableSectionElement>(true)

  // Sort each set of siblings before walking down the expanded branches.
  const visible: Entry<T>[] = []
  function visit(nodes: readonly T[], depth: number, parent?: Key) {
    const siblings = compare
      ? [...nodes].sort(order?.direction === 'ascending' ? compare : (a, b) => compare(b, a))
      : nodes
    for (const row of siblings) {
      const key = rowKey(row)
      const children = getChildren(row)
      const branch = !!children?.length
      const open = branch && expanded.has(key)
      visible.push({ row, key, depth, parent, branch, open })
      if (open) visit(children, depth + 1, key)
    }
  }
  visit(rows, 0)

  function toggle(key: Key) {
    const keys = new Set(expanded)
    if (!keys.delete(key)) keys.add(key)
    const next = [...keys]
    if (expandedKeys === undefined) update(next)
    onExpandedChange?.(next)
  }
  function reorder(key: string) {
    sort((prev) =>
      prev?.key !== key
        ? { key, direction: 'ascending' }
        : prev.direction === 'ascending'
          ? { key, direction: 'descending' }
          : undefined,
    )
  }

  function navigate(e: KeyboardEvent, index: number) {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.shiftKey ||
      e.nativeEvent.isComposing
    )
      return
    const node = visible[index]
    let move: Key | undefined
    switch (e.key) {
      case 'ArrowUp':
        move = visible[index - 1]?.key
        break
      case 'ArrowDown':
        move = visible[index + 1]?.key
        break
      case 'Home':
        move = visible[0].key
        break
      case 'End':
        move = visible.at(-1)?.key
        break
      case 'ArrowRight':
        if (node.open) move = visible[index + 1]?.key
        else if (node.branch) toggle(node.key)
        break
      case 'ArrowLeft':
        if (node.open) toggle(node.key)
        else move = node.parent
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    if (move !== undefined) byKey.current.get(move)?.focus()
  }

  return (
    <div className="yuani-table-frame" data-density={density}>
      <table
        {...props}
        className={['yuani-table', 'yuani-tree-table', className].filter(Boolean).join(' ')}
      >
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                style={{ textAlign: column.align, width: column.width }}
                aria-sort={column.sort && order?.key === column.key ? order.direction : undefined}
              >
                {column.sort ? (
                  <button
                    type="button"
                    className="yuani-table-sort"
                    onClick={() => reorder(column.key)}
                  >
                    {column.title}
                    <span aria-hidden>
                      <ChevronUp size={13} />
                      <ChevronDown size={13} />
                    </span>
                  </button>
                ) : (
                  column.title
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={body}>
          {visible.map(({ row, key, branch, open, depth }, index) => {
            const label = rowLabel?.(row) ?? String(key)
            function remember(el: HTMLElement | null) {
              if (el) byKey.current.set(key, el)
              else byKey.current.delete(key)
            }
            return (
              <tr key={key} data-depth={depth} data-branch={branch || undefined}>
                {columns.map((column, i) => (
                  <td key={column.key} style={{ textAlign: column.align }}>
                    {i ? (
                      column.render(row)
                    ) : (
                      <div
                        className="yuani-tree-cell"
                        style={{ paddingInlineStart: 'calc(' + depth + ' * var(--yuani-tree-step))' }}
                      >
                        {branch ? (
                          <button
                            ref={remember}
                            className="yuani-tree-toggle"
                            type="button"
                            aria-label={(open ? '收起' : '展开') + label}
                            aria-expanded={open}
                            onKeyDown={(e) => navigate(e, index)}
                            onClick={() => toggle(key)}
                          >
                            <ChevronRight size={15} aria-hidden />
                          </button>
                        ) : (
                          <span className="yuani-tree-leaf" aria-hidden />
                        )}
                        <span
                          className="yuani-tree-cell-label"
                          tabIndex={branch ? undefined : -1}
                          ref={branch ? undefined : remember}
                          onKeyDown={(e) => {
                            if (e.target === e.currentTarget) navigate(e, index)
                          }}
                        >
                          <span className="yuani-tree-level">第 {depth + 1} 层，</span>
                          {column.render(row)}
                        </span>
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            )
          })}
          {!visible.length && (
            <tr>
              <td colSpan={columns.length || 1} className="yuani-table-empty">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
