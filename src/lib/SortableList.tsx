import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type Key,
  type ReactNode,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  GripVertical,
  IndentDecrease,
  IndentIncrease,
  X,
} from 'lucide-react'
import { Button } from './Elements.tsx'
import { useFlow } from './Layout.tsx'

export type DragOptions = Pick<
  ComponentPropsWithRef<'div'>,
  'ref' | 'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  disabled?: boolean
  animated?: boolean
  empty?: ReactNode
}
export type SortableListProps<T> = DragOptions & {
  items: readonly T[]
  rowKey: (item: T) => Key
  rowLabel?: (item: T) => string
  renderItem: (item: T, index: number) => ReactNode
  onChange: (items: T[]) => void
}

// A position is always relative to the siblings *after* removing the source.
type Position = { parent?: string; index: number }
export type DragRow = Position & {
  id: string
  label: string
  body: ReactNode
  size: number
  disabled?: boolean
  level?: number
  expanded?: boolean
  childCount?: number
}
type Target = Position & { anchor: string; side: 'before' | 'after' | 'inside' }
type Draft = { id: string; target?: Target; pointer: boolean }
type DragRowsProps = DragOptions & {
  rows: DragRow[]
  onMove: (source: DragRow, position: Position) => void
  onToggle?: (id: string) => void
}

function scrollParent(element: HTMLElement) {
  for (let el = element.parentElement; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el
  }
  return document.scrollingElement
}

type Gesture = {
  id: string
  pointer: number
  x: number
  y: number
  handle: HTMLButtonElement
  moving: boolean
  scroll: Element | null
}

export function DragRows({
  rows,
  onMove,
  onToggle,
  disabled,
  animated = true,
  empty = '暂无内容',
  className,
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: DragRowsProps) {
  const track = useFlow(animated)
  const help = useId()
  const [draft, preview] = useState<Draft>()
  const [notice, announce] = useState('')
  const pointer = useRef<Gesture | null>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const ignoreClick = useRef(false)
  const restore = useRef<string | undefined>(undefined)
  const byId = new Map(rows.map((row) => [row.id, row]))
  const source = draft && byId.get(draft.id)
  const tree = !!onToggle
  const target = draft?.target

  function canReceive(item: DragRow, parent?: string) {
    if (parent === undefined) return true
    const folder = byId.get(parent)
    if (!folder || folder.disabled || folder.childCount === undefined) return false
    let node: DragRow | undefined = folder
    while (node) {
      if (node.id === item.id) return false
      node = node.parent === undefined ? undefined : byId.get(node.parent)
    }
    return true
  }
  function inside(item: DragRow, folder: DragRow): Target | undefined {
    if (!canReceive(item, folder.id)) return
    return {
      parent: folder.id,
      index: folder.childCount! - (folder.id === item.parent ? 1 : 0),
      anchor: folder.id,
      side: 'inside',
    }
  }
  function beside(item: DragRow, row: DragRow, after: boolean): Target | undefined {
    if (row.id === item.id || !canReceive(item, row.parent)) return
    const adjust = item.parent === row.parent && item.index < row.index ? 1 : 0
    return {
      parent: row.parent,
      index: row.index + (after ? 1 : 0) - adjust,
      anchor: row.id,
      side: after ? 'after' : 'before',
    }
  }
  function step(item: DragRow, key: string) {
    const { index, parent } = target ?? item
    const folder = parent === undefined ? undefined : byId.get(parent)
    const others = rows.filter((row) => row.parent === parent && row.id !== item.id)
    if (key === 'ArrowLeft') return folder && beside(item, folder, true)
    if (!others.length) return
    if (key === 'ArrowRight') return others[index - 1] && inside(item, others[index - 1])
    if (key === 'ArrowUp') return others[index - 1] && beside(item, others[index - 1], false)
    if (key === 'ArrowDown') return others[index] && beside(item, others[index], true)
    if (key === 'Home') return beside(item, others[0], false)
    if (key === 'End') return beside(item, others[others.length - 1], true)
  }
  function description(item: DragRow, slot: Position) {
    const place = slot.parent === undefined ? (tree ? '根目录' : '') : byId.get(slot.parent)?.label
    return item.label + '，' + (place ? place + '，' : '') + '第 ' + (slot.index + 1) + ' 位'
  }
  function finish(item?: DragRow, slot?: Target) {
    pointer.current = null
    cancelAnimationFrame(frame.current)
    preview(undefined)
    if (!item || item.disabled || disabled || !slot || !canReceive(item, slot.parent)) {
      announce('已取消移动')
      return
    }
    restore.current = item.id
    announce('已放下' + description(item, slot))
    if (item.index !== slot.index || item.parent !== slot.parent) onMove(item, slot)
  }
  function select(row: DragRow) {
    if (disabled || row.disabled) return
    if (source === row) {
      finish(row, target)
      return
    }
    announce('已拾起' + description(row, row))
    preview({ id: row.id, pointer: false })
  }
  function shift(row: DragRow, key: string) {
    const next = step(row, key)
    if (!next) return
    preview({ id: row.id, target: next, pointer: false })
    announce(description(row, next))
  }
  function navigate(e: KeyboardEvent, row: DragRow) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.nativeEvent.isComposing || pointer.current) return
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) select(row)
    } else if (
      source === row &&
      ['ArrowUp', 'ArrowDown', 'Home', 'End', ...(tree ? ['ArrowLeft', 'ArrowRight'] : [])].includes(e.key)
    ) {
      e.preventDefault()
      e.stopPropagation()
      shift(row, e.key)
    }
  }

  // Hit-test layout coordinates, not the transformed boxes of an interrupted animation.
  function locate(item: DragRow, x: number, y: number): Target | undefined {
    const root = track.current!
    if (root.children.length !== rows.length || !rows.length) return
    const box = root.getBoundingClientRect()
    const py = y - box.top
    if (ghost.current)
      ghost.current.style.transform = 'translateY(' + Math.max(0, Math.min(box.height - 30, py - 15)) + 'px)'
    if (x < box.left - 36 || x > box.right + 36 || py < -30 || py > box.height + 30) return
    const nodes = root.children
    let index = 0
    while (index < rows.length - 1) {
      const row = nodes[index] as HTMLElement
      if (py < (row.offsetTop + row.offsetHeight + (nodes[index + 1] as HTMLElement).offsetTop) / 2) break
      index++
    }
    const hit = rows[index]
    const el = nodes[index] as HTMLElement
    const ratio = (py - el.offsetTop) / el.offsetHeight
    if (hit.childCount !== undefined && ratio > 0.24 && ratio < 0.76) return inside(item, hit)
    const after =
      hit.childCount === undefined && ratio >= 0.3 && ratio <= 0.7 ? index > rows.indexOf(item) : ratio > 0.5
    return beside(item, hit, after)
  }
  function renderPointer() {
    const drag = pointer.current
    if (!drag?.moving) return
    const row = byId.get(drag.id)
    if (!row || row.disabled || disabled) {
      finish()
      return
    }
    const next = locate(row, drag.x, drag.y)
    preview((old) =>
      old?.pointer && old.target?.anchor === next?.anchor && old.target?.side === next?.side
        ? old
        : { id: row.id, pointer: true, target: next },
    )
    const host = drag.scroll
    if (!host) return
    const viewport =
      host === document.scrollingElement
        ? { top: 0, bottom: window.innerHeight }
        : host.getBoundingClientRect()
    const dy = drag.y < viewport.top + 36 ? -8 : drag.y > viewport.bottom - 36 ? 8 : 0
    if (dy) {
      const top = host.scrollTop
      host.scrollTop += dy
      if (host.scrollTop !== top) frame.current = requestAnimationFrame(renderPointer)
    }
  }
  function begin(e: PointerEvent<HTMLButtonElement>, item: DragRow) {
    if (!e.isPrimary || e.button !== 0 || pointer.current || item.disabled || disabled) return
    const handle = e.currentTarget
    ignoreClick.current = false
    handle.focus({ preventScroll: true })
    handle.setPointerCapture(e.pointerId)
    pointer.current = {
      id: item.id,
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      handle,
      moving: false,
      scroll: scrollParent(handle),
    }
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const drag = pointer.current
    if (!drag || e.pointerId !== drag.pointer) return
    if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return
    drag.moving = true
    ignoreClick.current = true
    drag.x = e.clientX
    drag.y = e.clientY
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(renderPointer)
  }
  function drop(e: PointerEvent<HTMLButtonElement>, item: DragRow) {
    const drag = pointer.current
    if (!drag || drag.pointer !== e.pointerId) return
    pointer.current = null
    if (drag.moving) finish(item, locate(item, e.clientX, e.clientY))
  }
  function abort(e: PointerEvent<HTMLButtonElement>) {
    if (pointer.current?.pointer === e.pointerId) finish()
  }
  useLayoutEffect(() => {
    const drag = pointer.current
    if (
      (disabled && (draft || drag)) ||
      (draft && (!source || source.disabled)) ||
      (drag && !drag.handle.isConnected)
    ) {
      finish()
      return
    }
    if (drag?.moving && ghost.current && track.current) {
      const box = track.current.getBoundingClientRect()
      ghost.current.style.transform =
        'translateY(' + Math.max(0, Math.min(box.height - 30, drag.y - box.top - 15)) + 'px)'
    }
    if (restore.current !== undefined) {
      const item = rows.findIndex((r) => r.id === restore.current)
      const handle = track.current?.children[item]?.querySelector<HTMLButtonElement>('.yuani-drag-grip')
      handle?.focus({ preventScroll: true })
      restore.current = undefined
    }
  })
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])

  let marker = target?.anchor
  if (target?.side === 'after') {
    let i = rows.findIndex((r) => r.id === marker)
    const level = rows[i]?.level ?? 1
    while (i >= 0 && (rows[i + 1]?.level ?? 0) > level) marker = rows[++i].id
  }
  const keys = tree ? ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
  const arrows: Record<string, [string, typeof ArrowUp]> = {
    ArrowUp: ['上移', ArrowUp],
    ArrowDown: ['下移', ArrowDown],
    ArrowLeft: ['提升层级', IndentDecrease],
    ArrowRight: ['移入前一目录', IndentIncrease],
  }
  return (
    <div
      {...props}
      className={['yuani-drag', className].filter(Boolean).join(' ')}
      data-animated={animated || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (draft || pointer.current)) {
          e.preventDefault()
          e.stopPropagation()
          restore.current = source?.id
          finish()
        }
      }}
      onBlur={(e) => {
        // Reaching a boundary can disable the arrow that owns focus.
        if (!e.relatedTarget && e.target.matches(':disabled')) return
        if (draft && !pointer.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) finish()
      }}
    >
      <span id={help} hidden>
        拖动手柄，或按空格、回车拾起和放下。上下键移动，Home 和 End 移到首尾。
        {tree ? '向右移入前一目录，向左提升一级。' : ''}按 Esc 取消。
      </span>
      <span role="status" className="yuani-drag-announcement">
        {notice}
      </span>
      <div className="yuani-drag-stage">
        <div
          ref={track}
          role={tree ? 'tree' : 'list'}
          aria-label={label}
          aria-labelledby={by}
          aria-disabled={disabled || undefined}
          className="yuani-drag-track"
        >
          {rows.map((row) => {
            const moving = source === row
            const locked = disabled || row.disabled
            const folder = row.expanded !== undefined
            const landing = marker === row.id ? target?.side : undefined
            return (
              <div
                key={row.id}
                role={tree ? 'treeitem' : 'listitem'}
                aria-label={tree ? row.label : undefined}
                aria-disabled={locked || undefined}
                aria-level={row.level}
                aria-expanded={row.expanded}
                aria-posinset={row.index + 1}
                aria-setsize={row.size}
                className="yuani-drag-row"
                data-dragging={moving || undefined}
                data-landing={landing}
                style={
                  tree
                    ? { marginInlineStart: 'min(35%, ' + Math.max(0, (row.level ?? 1) - 1) * 16 + 'px)' }
                    : undefined
                }
              >
                {tree &&
                  (folder ? (
                    <button
                      className="yuani-drag-toggle"
                      type="button"
                      aria-label={(row.expanded ? '收起' : '展开') + row.label}
                      aria-expanded={row.expanded}
                      disabled={locked}
                      onClick={() => {
                        if (draft) finish()
                        onToggle(row.id)
                      }}
                    >
                      <ChevronRight size={15} aria-hidden />
                    </button>
                  ) : (
                    <span className="yuani-drag-branch" aria-hidden />
                  ))}
                <div className="yuani-drag-body">{row.body}</div>
                <button
                  type="button"
                  className="yuani-drag-grip"
                  aria-label={'移动' + row.label}
                  aria-describedby={help}
                  aria-pressed={moving}
                  disabled={locked}
                  onPointerDown={(e) => begin(e, row)}
                  onPointerMove={move}
                  onPointerUp={(e) => drop(e, row)}
                  onPointerCancel={abort}
                  onLostPointerCapture={abort}
                  onKeyDown={(e) => navigate(e, row)}
                  onClick={(e) => {
                    if (ignoreClick.current && e.detail) {
                      ignoreClick.current = false
                      return
                    }
                    select(row)
                  }}
                >
                  <GripVertical size={17} aria-hidden />
                </button>
              </div>
            )
          })}
        </div>
        {draft?.pointer && source && (
          <div className="yuani-drag-chip" aria-hidden ref={ghost} data-reject={!target || undefined}>
            <GripVertical size={14} />
            <span>{target ? source.label : '松开取消'}</span>
          </div>
        )}
      </div>
      {!rows.length && empty != null && empty !== false && <div className="yuani-drag-empty">{empty}</div>}
      {source && !draft?.pointer && (
        <div className="yuani-drag-controls">
          <small>{description(source, target ?? source)}</small>
          <div
            role="group"
            aria-label="移动操作"
            onMouseDown={(e) => {
              if (e.button === 0) e.preventDefault()
            }}
          >
            {keys.map((key) => {
              const [name, Icon] = arrows[key]
              return (
                <Button
                  key={key}
                  aria-label={name}
                  title={name}
                  variant="secondary"
                  disabled={!step(source, key)}
                  onClick={() => shift(source, key)}
                >
                  <Icon size={15} aria-hidden />
                </Button>
              )
            })}
            <Button
              variant="secondary"
              aria-label="取消移动"
              title="取消移动"
              onClick={() => {
                restore.current = source.id
                finish()
              }}
            >
              <X size={15} aria-hidden />
            </Button>
            <Button aria-label="完成移动" title="完成移动" onClick={() => finish(source, target)}>
              <Check size={15} aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export function SortableList<T>({
  items,
  rowKey,
  rowLabel,
  renderItem,
  onChange,
  className,
  ...props
}: SortableListProps<T>) {
  const rows = items.map((item, index) => {
    const id = String(rowKey(item))
    return { id, index, size: items.length, label: rowLabel?.(item) ?? id, body: renderItem(item, index) }
  })
  return (
    <DragRows
      {...props}
      className={['yuani-sortable-list', className].filter(Boolean).join(' ')}
      rows={rows}
      onMove={(from, to) => {
        const next = [...items]
        const [item] = next.splice(from.index, 1)
        next.splice(to.index, 0, item)
        onChange(next)
      }}
    />
  )
}
