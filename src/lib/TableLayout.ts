import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { RegularTableProps, TableColumn } from './RegularTable.tsx'
import { arrangeColumns, widthRange } from './TableModel.ts'
import { useYuaniLocale } from './localeContext.ts'

type LayoutProps<T> = Pick<
  RegularTableProps<T>,
  | 'columns'
  | 'columnOrder'
  | 'hiddenColumns'
  | 'onColumnOrderChange'
  | 'columnWidths'
  | 'onColumnWidthsChange'
  | 'rowSelection'
  | 'resizable'
  | 'reorderable'
>
type Widths = Record<string, number>

function headers(table: HTMLTableElement) {
  return Array.from(table.tHead!.rows)
    .flatMap((row) => Array.from(row.cells).filter((th) => th.hasAttribute('data-leaf')))
    .sort((a, b) => Number(a.dataset.leaf) - Number(b.dataset.leaf))
}

// Measure the actual track widths, including percentages, auto layout and the
// selection column. One variable per pinned track serves header, body and footer.
function observeTracks(table: HTMLTableElement) {
  const frame = table.parentElement!
  const cells = headers(table)
  function measure() {
    const widths = cells.map((cell) => cell.getBoundingClientRect().width)
    const offsets = { left: 0, right: 0 }
    for (const side of ['left', 'right'] as const) {
      for (let i = 0; i < cells.length; i++) {
        const index = side === 'left' ? i : cells.length - i - 1
        const cell = cells[index]
        if (cell.dataset.pin !== side) break
        table.style.setProperty('--yta-pin-' + cell.dataset.leaf, offsets[side] + 'px')
        offsets[side] += widths[index]
      }
    }
    const cramped = offsets.left + offsets.right > frame.clientWidth - 80
    table.toggleAttribute('data-unpinned', cramped)
    frame.style.scrollPaddingLeft = (cramped ? 0 : offsets.left) + 'px'
    frame.style.scrollPaddingRight = (cramped ? 0 : offsets.right) + 'px'
  }
  measure()
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
  for (const cell of cells) observer?.observe(cell)
  observer?.observe(frame)
  return () => {
    observer?.disconnect()
    frame.style.removeProperty('scroll-padding-left')
    frame.style.removeProperty('scroll-padding-right')
  }
}

export function useTableLayout<T>({
  columns,
  columnOrder,
  hiddenColumns,
  onColumnOrderChange,
  columnWidths,
  onColumnWidthsChange,
  rowSelection,
  resizable,
  reorderable,
}: LayoutProps<T>) {
  const { t } = useYuaniLocale()
  const frame = useRef<HTMLDivElement>(null)
  const [order, setOrder] = useState<string[]>([])
  const [sizes, setSizes] = useState<Widths>({})
  const [preview, showPreview] = useState<Widths>()
  const [message, announce] = useState('')
  const allTracks = arrangeColumns(columns, columnOrder ?? order)
  const shown = hiddenColumns?.length
    ? allTracks.filter((col) => !hiddenColumns.includes(col.key))
    : allTracks
  const tracks = shown.length ? shown : allTracks.slice(0, 1)
  const pinned = tracks.some((col) => col.fixed)
  const widths = preview ?? columnWidths ?? sizes
  const layoutKey = JSON.stringify(tracks.map((col) => [col.key, col.fixed, col.group]))
  const selectable = !!rowSelection

  useLayoutEffect(() => {
    if (pinned) return observeTracks(frame.current!.querySelector('table')!)
  }, [layoutKey, pinned, selectable])

  function pin(index: number, end = index): CSSProperties {
    const side = index === -1 ? (pinned ? 'left' : undefined) : tracks[index].fixed
    return side ? { [side]: 'var(--yta-pin-' + (side === 'right' ? end : index) + ', 0px)' } : {}
  }

  function width(col: TableColumn<T>) {
    const stored = widths[col.key]
    if (Number.isFinite(stored)) return widthRange(col).clamp(stored)
    if (resizable && typeof col.width === 'number') return widthRange(col).clamp(col.width)
    return col.width ?? (resizable ? widthRange(col).clamp(148) : undefined)
  }
  const sized = resizable || tracks.some((col) => Number.isFinite(widths[col.key]))
  const tableStyle: CSSProperties = sized
    ? {
        tableLayout: 'fixed',
        width:
          'calc(' +
          [
            selectable ? '44px' : '0px',
            ...tracks.map((col) => {
              const size = width(col)
              return typeof size === 'number' ? size + 'px' : (size ?? '148px')
            }),
          ].join(' + ') +
          ')',
        minWidth: '100%',
      }
    : {}

  function resize(index: number, size?: number, transient = false) {
    const column = tracks[index]
    const next = { ...(columnWidths ?? sizes) }
    if (size === undefined) delete next[column.key]
    else next[column.key] = widthRange(column).clamp(size)
    if (transient) return showPreview(next)
    showPreview(undefined)
    if (columnWidths === undefined) setSizes(next)
    onColumnWidthsChange?.(next)
    announce(
      typeof column.title === 'string'
        ? size === undefined ? t('{label}已恢复默认宽度', { label: column.title })
          : t('{label}列宽 {width} 像素', { label: column.title, width: next[column.key] })
        : '',
    )
  }

  function movable(from: number, to: number) {
    return !!tracks[to] && tracks[from].fixed === tracks[to].fixed
  }
  function move(from: number, to: number) {
    if (from === to || !movable(from, to)) return
    const names = tracks.map((col) => col.key)
    names.splice(to, 0, ...names.splice(from, 1))
    let i = 0
    const next = allTracks.map((col) => (tracks.includes(col) ? names[i++] : col.key))
    if (columnOrder === undefined) setOrder(next)
    onColumnOrderChange?.(next)
    const col = tracks[from]
    announce(t('{label}已移至第 {index} 列', { label: typeof col.title === 'string' ? col.title : col.key, index: to + 1 }))
    requestAnimationFrame(() => {
      const table = frame.current?.querySelector('table')
      if (!table) return
      const handle = headers(table)
        .find((cell) => cell.dataset.column === col.key)
        ?.querySelector<HTMLButtonElement>('button.yta-grip')
      handle?.focus({ preventScroll: true })
      handle?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }

  // Pointer capture also supports touch. Keep the DOM order stable until drop.
  function drag(index: number, event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return
    const handle = event.currentTarget
    const root = frame.current!
    const cells = headers(handle.closest('table')!).filter((th) => th.dataset.column !== undefined)
    handle.setPointerCapture(event.pointerId)
    let target = index
    const clear = () => {
      delete cells[target].dataset.drop
      handle.removeEventListener('pointermove', update)
      handle.removeEventListener('pointerup', finish)
      handle.removeEventListener('lostpointercapture', clear)
      handle.removeEventListener('keydown', escape)
      if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clear()
    }
    const finish = () => {
      clear()
      move(index, target)
    }
    const update = (e: globalThis.PointerEvent) => {
      const { left, right } = root.getBoundingClientRect()
      if (e.clientX < left + 20) root.scrollLeft -= 16
      if (e.clientX > right - 20) root.scrollLeft += 16
      const to = cells.findIndex((th, i) => {
        const box = th.getBoundingClientRect()
        return movable(index, i) && e.clientX >= box.left && e.clientX < box.right
      })
      if (to === -1 || to === target) return
      delete cells[target].dataset.drop
      target = to
      if (to !== index) cells[to].dataset.drop = to < index ? 'before' : 'after'
    }
    handle.addEventListener('pointermove', update)
    handle.addEventListener('pointerup', finish)
    handle.addEventListener('lostpointercapture', clear)
    handle.addEventListener('keydown', escape)
  }

  return {
    frame,
    tracks,
    order: allTracks.map((col) => col.key),
    widths,
    restore(next: string[], sizes: Widths) {
      showPreview(undefined)
      if (columnOrder === undefined) setOrder(next)
      if (columnWidths === undefined) setSizes(sizes)
      onColumnOrderChange?.(next)
      onColumnWidthsChange?.(sizes)
    },
    pinned,
    tableStyle,
    pin,
    width,
    resize,
    cancelResize: () => showPreview(undefined),
    move,
    movable,
    drag,
    message,
    resizable,
    reorderable,
    layoutKey,
  }
}
