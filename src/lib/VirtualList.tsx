import { useState, useLayoutEffect, useRef, useImperativeHandle, type ReactNode, type Key } from 'react'
import { Scrollbar, type ScrollbarProps } from './Scrollbar.tsx'

export type VirtualListProps<T> = Omit<ScrollbarProps, 'axis' | 'height' | 'children'> & {
  items: readonly T[]
  renderItem: (item: T, index: number) => ReactNode
  rowKey?: (item: T, index: number) => Key
  height?: number
  /** Every row occupies the same number of CSS pixels, including any internal padding. */
  itemHeight?: number
  /** Extra rows rendered above and below the visible range. */
  overscan?: number
  empty?: ReactNode
}

function positive(n: number, fallback: number) {
  return Number.isFinite(n) && n >= 1 ? n : fallback
}

export function VirtualList<T>({
  items,
  renderItem,
  rowKey,
  height = 240,
  itemHeight = 48,
  overscan = 3,
  empty = '暂无内容',
  ref,
  onScroll,
  className,
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: VirtualListProps<T>) {
  const view = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => view.current!, [])
  const size = positive(itemHeight, 48)
  const extent = positive(height, 240)
  const pad = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 3
  const count = items.length
  const [range, update] = useState(() => ({ start: 0, end: Math.ceil(extent / size) }))
  const [focused, focus] = useState<number | null>(null)

  // Update at row boundaries. Native scrolling handles individual pixels.
  function sync(el: HTMLDivElement) {
    const visible = el.clientHeight || extent
    const y = Math.min(Math.max(0, el.scrollTop), Math.max(0, count * size - visible))
    const start = Math.floor(y / size),
      end = Math.ceil((y + visible) / size)
    update((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }
  useLayoutEffect(() => {
    const el = view.current!
    const observer = new ResizeObserver(() => sync(el))
    observer.observe(el)
    sync(el)
    return () => observer.disconnect()
  }, [extent, size, count])

  const first = Math.max(0, range.start - pad)
  const last = Math.min(count, range.end + pad)
  const rows = []
  function row(index: number) {
    const item = items[index]
    return (
      <li
        key={rowKey?.(item, index) ?? index}
        aria-setsize={count}
        aria-posinset={index + 1}
        style={{ top: size * index, height: size }}
        onFocus={() => focus(index)}
        onBlur={() => focus(null)}
      >
        {renderItem(item, index)}
      </li>
    )
  }
  // Keep an interactive row mounted if the user wheels it out of view.
  if (focused !== null && focused < first && focused < count) rows.push(row(focused))
  for (let i = first; i < last; i++) rows.push(row(i))
  if (focused !== null && focused >= last && focused < count) rows.push(row(focused))
  return (
    <Scrollbar
      {...props}
      ref={view}
      className={['yuani-virtual-list', className].filter(Boolean).join(' ')}
      height={extent}
      aria-label={label ?? (by ? undefined : '虚拟列表')}
      aria-labelledby={by}
      onScroll={(event) => {
        sync(event.currentTarget)
        onScroll?.(event)
      }}
    >
      {count > 0 ? (
        <ul role="list" className="yuani-virtual-rows" style={{ height: count * size }}>
          {rows}
        </ul>
      ) : (
        empty != null &&
        empty !== false && (
          <div className="yuani-virtual-empty" role="status" style={{ minHeight: extent }}>
            {empty}
          </div>
        )
      )}
    </Scrollbar>
  )
}
