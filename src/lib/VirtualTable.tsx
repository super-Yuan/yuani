import { reducedMotion } from './motion.ts'
import {
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
  type Key,
  type ReactNode,
} from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { Scrollbar, type ScrollbarProps } from './Scrollbar.tsx'
import type { BaseTableColumn } from './RegularTable.tsx'

export type VirtualTableHandle = {
  /** Index in the current sort order, starting at zero. */
  scrollToIndex: (index: number) => void
  scrollToKey: (key: Key) => void
  focus: () => void
}
export type VirtualTableProps<T> = Omit<ScrollbarProps, 'children' | 'axis' | 'height' | 'ref'> & {
  rows: readonly T[]
  columns: readonly BaseTableColumn<T>[]
  rowKey: (row: T) => Key
  height?: number
  rowHeight?: number
  overscan?: number
  minWidth?: number
  onRangeChange?: (start: number, end: number, first: T | undefined) => void
  empty?: ReactNode
  ref?: Ref<VirtualTableHandle>
}

type Order = { key: string; direction: 'ascending' | 'descending' }

function pixels(value: number, fallback: number, min: number) {
  return Number.isFinite(value) && value > 0 ? Math.max(min, Math.round(value)) : fallback
}
export function VirtualTable<T>({
  rows,
  columns,
  rowKey,
  height = 248,
  rowHeight = 44,
  overscan = 3,
  minWidth = 0,
  ref,
  onScroll,
  onKeyDown,
  onRangeChange,
  className,
  empty = '暂无数据',
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: VirtualTableProps<T>) {
  const view = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLTableSectionElement>(null)
  const [order, sort] = useState<Order>()
  const [focus, setFocus] = useState<number>()
  const [target, locate] = useState<{ index: number }>()
  const extent = pixels(height, 248, 84),
    size = pixels(rowHeight, 44, 24)
  const buffer = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 3
  const [range, update] = useState(() => ({ start: 0, end: Math.ceil((extent - 40) / size) }))
  const count = rows.length
  const comparator = order && columns.find((c) => c.key === order.key)?.sort
  const data = useMemo(
    () =>
      comparator
        ? [...rows].sort(order?.direction === 'ascending' ? comparator : (a, b) => comparator(b, a))
        : rows,
    [rows, comparator, order],
  )
  // A parent may build a fresh array or callback on each render. Notify only
  // when the visible range or its leading key changes, not on object identity.
  const firstKey = range.start < count ? rowKey(data[range.start]) : undefined
  const observed = useRef<{ start: number; end: number; key: Key | undefined } | undefined>(undefined)
  useLayoutEffect(() => {
    if (!onRangeChange) {
      observed.current = undefined
      return
    }
    if (range.start >= count && count) return
    const start = Math.min(range.start, count),
      end = Math.min(range.end, count)
    const before = observed.current
    if (before && before.start === start && before.end === end && before.key === firstKey) return
    observed.current = { start, end, key: firstKey }
    onRangeChange(start, end, data[start])
  }, [range, count, data, firstKey, onRangeChange])

  function capacity() {
    return Math.max(1, (view.current?.clientHeight || extent) - (head.current?.offsetHeight || 40))
  }
  function sync() {
    const visible = capacity()
    const top = Math.max(0, Math.min(view.current!.scrollTop, count * size - visible))
    const start = Math.floor(top / size),
      end = Math.ceil((top + visible) / size)
    update((old) => (old.start === start && old.end === end ? old : { start, end }))
  }
  useLayoutEffect(() => {
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(view.current!)
    observer.observe(head.current!)
    return () => observer.disconnect()
  }, [size, count, extent])

  function jump(index: number) {
    if (!count || !Number.isFinite(index)) return
    const to = Math.min(count - 1, Math.max(0, Math.floor(index)))
    view.current!.scrollTop = to * size
    sync()
    locate({ index: to })
  }
  useImperativeHandle(ref, () => ({
    focus: () => view.current?.focus(),
    scrollToIndex: jump,
    scrollToKey(key) {
      const index = data.findIndex((row) => rowKey(row) === key)
      if (index !== -1) jump(index)
    },
  }))
  useLayoutEffect(() => {
    if (!target || reducedMotion(view.current)) return
    const row = view.current!.querySelector<HTMLElement>(
      'tbody tr[aria-rowindex="' + (target.index + 2) + '"]',
    )
    const motion = row?.animate?.(
      [{ backgroundColor: 'var(--yuani-primary-soft)' }, { backgroundColor: 'transparent' }],
      { duration: 780, easing: 'ease-out' },
    )
    return () => motion?.cancel()
  }, [target])
  function toggle(key: string) {
    view.current!.scrollTop = 0
    sync()
    locate(undefined)
    sort((before) =>
      before?.key !== key
        ? { key, direction: 'ascending' }
        : before.direction === 'ascending'
          ? { key, direction: 'descending' }
          : undefined,
    )
  }

  const shown: ReactNode[] = []
  // Spacers keep the table's natural height, so sticky headers and the browser's
  // horizontal scroll still work. Preserve an off-screen cell if it owns focus.
  function spacer(from: number, to: number) {
    if (to <= from) return
    shown.push(
      <tr key={'gap-' + from} className="yuani-vtable-spacer" aria-hidden="true">
        <td colSpan={columns.length || 1} style={{ height: (to - from) * size }} />
      </tr>,
    )
  }
  function row(index: number) {
    const record = data[index]
    shown.push(
      <tr
        key={'row-' + rowKey(record)}
        aria-rowindex={index + 2}
        onFocus={() => setFocus(index)}
        onBlur={() => setFocus(undefined)}
      >
        {columns.map((column) => (
          <td key={column.key} style={{ textAlign: column.align }}>
            <div className="yuani-vtable-cell" style={{ height: size - 1 }}>
              <div>{column.render(record)}</div>
            </div>
          </td>
        ))}
      </tr>,
    )
  }
  const start = Math.max(0, Math.min(count, range.start) - buffer)
  const end = Math.min(count, range.end + buffer)
  if (focus !== undefined && focus < start) {
    spacer(0, focus)
    row(focus)
    spacer(focus + 1, start)
  } else spacer(0, start)
  for (let index = start; index < end; index++) row(index)
  if (focus !== undefined && focus >= end && focus < count) {
    spacer(end, focus)
    row(focus)
    spacer(focus + 1, count)
  } else spacer(end, count)
  const name = label ?? (by ? undefined : '虚拟表格')
  return (
    <Scrollbar
      {...props}
      axis="both"
      ref={view}
      height={extent}
      className={['yuani-virtual-table', className].filter(Boolean).join(' ')}
      aria-label={name}
      aria-labelledby={by}
      onScroll={(e) => {
        sync()
        onScroll?.(e)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (
          event.target !== event.currentTarget ||
          event.defaultPrevented ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey
        )
          return
        const el = event.currentTarget
        switch (event.key) {
          case 'ArrowDown':
            el.scrollTop += size
            break
          case 'ArrowUp':
            el.scrollTop -= size
            break
          case 'PageDown':
            el.scrollTop += capacity()
            break
          case 'PageUp':
            el.scrollTop -= capacity()
            break
          case 'Home':
            el.scrollTop = 0
            break
          case 'End':
            el.scrollTop = el.scrollHeight
            break
          default:
            return
        }
        event.preventDefault()
        sync()
      }}
    >
      <table
        className="yuani-table yuani-vtable"
        aria-label={name}
        aria-labelledby={by}
        aria-rowcount={count ? count + 1 : 2}
        style={{ minWidth: Number.isFinite(minWidth) ? Math.max(0, minWidth) : 0 }}
      >
        <thead ref={head}>
          <tr aria-rowindex={1}>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={{ textAlign: col.align, width: col.width }}
                aria-sort={col.sort && order?.key === col.key ? order.direction : undefined}
              >
                {col.sort ? (
                  <button type="button" className="yuani-table-sort" onClick={() => toggle(col.key)}>
                    {col.title}
                    <span aria-hidden>
                      <ChevronUp size={13} />
                      <ChevronDown size={13} />
                    </span>
                  </button>
                ) : (
                  col.title
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody key={order ? order.key + '-' + order.direction : 'original'}>
          {count ? (
            shown
          ) : (
            <tr aria-rowindex={2}>
              <td className="yuani-table-empty" colSpan={columns.length || 1}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </Scrollbar>
  )
}
