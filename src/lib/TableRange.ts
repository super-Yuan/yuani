import { useRef, useState, type Key, type TdHTMLAttributes } from 'react'
import { pasteSize, type PasteOutcome } from './TablePaste.ts'

export type TableCellRange = {
  rowStart: number
  rowEnd: number
  columnStart: number
  columnEnd: number
  rowKeys: Key[]
  columnKeys: string[]
}
type Point = { x: number; y: number }
type Selection = { anchor: Point; focus: Point; source: string }
export type PasteHandler = (range: TableCellRange, text: string) => PasteOutcome

export function useTableRange<T>(
  enabled: boolean,
  rows: readonly T[],
  columns: readonly { key: string }[],
  rowKey: (row: T) => Key,
  onChange?: (range: TableCellRange | undefined) => void,
  onPaste?: PasteHandler,
) {
  const [state, set] = useState<Selection>()
  const [extending, extend] = useState(false)
  const [feedback, report] = useState<PasteOutcome>()
  const pressed = useRef<number | undefined>(undefined)
  const source = enabled
    ? JSON.stringify([rows.map((row) => String(rowKey(row))), columns.map((col) => col.key)])
    : ''
  const current = enabled && source === state?.source ? state : undefined

  function describe(a: Point, b: Point) {
    const columnStart = Math.min(a.x, b.x),
      columnEnd = Math.max(a.x, b.x)
    const rowStart = Math.min(a.y, b.y),
      rowEnd = Math.max(a.y, b.y)
    return {
      rowStart,
      rowEnd,
      columnStart,
      columnEnd,
      rowKeys: rows.slice(rowStart, rowEnd + 1).map((row) => rowKey(row)),
      columnKeys: columns.slice(columnStart, columnEnd + 1).map((col) => col.key),
    }
  }
  const range = current && describe(current.anchor, current.focus)
  function select(anchor: Point, focus: Point) {
    set({ anchor, focus, source })
    report(undefined)
    onChange?.(describe(anchor, focus))
  }
  function clear() {
    set(undefined)
    report(undefined)
    extend(false)
    onChange?.(undefined)
  }
  function paste(text: string, point: Point) {
    if (!onPaste) return
    const size = pasteSize(text)
    if (!size) {
      report({ error: '请粘贴规则的表格数据，一次最多 10,000 格。', count: 0 })
      return
    }
    const selected = range ?? describe(point, point)
    const start = { x: selected.columnStart, y: selected.rowStart }
    const target =
      selected.rowKeys.length === 1 && selected.columnKeys.length === 1
        ? describe(start, { x: start.x + size.width - 1, y: start.y + size.height - 1 })
        : selected
    const result = onPaste(target, text)
    if (!result.error) select(start, { x: target.columnEnd, y: target.rowEnd })
    report(result)
  }

  function cell(
    y: number,
    x: number,
  ): TdHTMLAttributes<HTMLTableCellElement> & { 'data-grid-cell'?: string; 'data-grid-selected'?: string } {
    if (!enabled) return {}
    const point = { x, y }
    const active =
      !!range && x >= range.columnStart && x <= range.columnEnd && y >= range.rowStart && y <= range.rowEnd
    return {
      tabIndex: (current ? current.focus.x === x && current.focus.y === y : x === 0 && y === 0) ? 0 : -1,
      'data-grid-cell': y + '-' + x,
      'data-grid-selected': active ? 'true' : undefined,
      onPointerDown(e) {
        if (
          e.button !== 0 ||
          (e.target as Element).closest('a,button,input,textarea,select,[contenteditable]')
        )
          return
        pressed.current = e.pointerId
        if (e.pointerType === 'mouse') e.preventDefault()
        e.currentTarget.focus({ preventScroll: true })
        select((e.shiftKey || extending) && current ? current.anchor : point, point)
        extend(false)
      },
      onPointerUp() {
        pressed.current = undefined
      },
      onPointerCancel() {
        pressed.current = undefined
      },
      onPointerEnter(e) {
        if (e.pointerType === 'touch' || !current || !(e.buttons & 1) || pressed.current !== e.pointerId)
          return
        select(current.anchor, point)
        e.currentTarget.focus({ preventScroll: true })
        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      },
      onKeyDown(e) {
        if (e.target !== e.currentTarget) return
        if (e.key === 'Escape') {
          clear()
          return
        }
        if (e.key === 'Enter') {
          e.currentTarget.querySelector<HTMLButtonElement>('.yuani-edit-value')?.click()
          return
        }
        const to = { x, y }
        if (e.key === 'ArrowLeft') to.x--
        else if (e.key === 'ArrowRight') to.x++
        else if (e.key === 'ArrowUp') to.y--
        else if (e.key === 'ArrowDown') to.y++
        else if (e.key === ' ') {
          e.preventDefault()
          select(point, point)
          return
        } else return
        e.preventDefault()
        const next = e.currentTarget
          .closest('table')
          ?.querySelector<HTMLElement>('[data-grid-cell="' + to.y + '-' + to.x + '"]')
        if (!next) return
        select(e.shiftKey && current ? current.anchor : e.shiftKey ? point : to, to)
        next.focus()
      },
      onCopy(e) {
        if (e.target !== e.currentTarget || !range) return
        const table = e.currentTarget.closest('table')
        if (!table) return
        const data = range.rowKeys
          .map((_, i) =>
            range.columnKeys
              .map((_, j) => {
                const node = table.querySelector<HTMLElement>(
                  '[data-grid-cell="' + (range.rowStart + i) + '-' + (range.columnStart + j) + '"]',
                )
                const text = node?.innerText.trim() ?? ''
                return /["\t\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
              })
              .join('\t'),
          )
          .join('\n')
        e.preventDefault()
        e.clipboardData.setData('text/plain', data)
      },
      onPaste(e) {
        if (!onPaste || e.target !== e.currentTarget) return
        e.preventDefault()
        paste(e.clipboardData.getData('text/plain'), point)
      },
    }
  }
  return { range, extending, extend, feedback, cell, clear }
}
