import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { GripHorizontal, Move } from 'lucide-react'
import { useFlow } from './Layout.tsx'
import type { SortableListProps } from './SortableList.tsx'

export type DragLayoutProps<T> = SortableListProps<T> & {
  /** Maximum track count. On narrow screens the layout reduces this automatically. */
  columns?: number
  minColumnWidth?: number
  gap?: number
  span?: (item: T) => number
}

type Slot = { left: number; top: number; right: number; bottom: number }
type Gesture = {
  id: number
  key: string
  x: number
  y: number
  pointerStart: [number, number]
  slots: Slot[]
  scroll: Element | null
  moving: boolean
}
type Pick = { key: string; target: number; pointer: boolean }

function scrollHost(node: HTMLElement) {
  for (let el = node.parentElement; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el
  }
  return document.scrollingElement
}
function box(node: HTMLElement): Slot {
  const { offsetLeft: left, offsetTop: top } = node
  return { left, top, right: left + node.offsetWidth, bottom: top + node.offsetHeight }
}
function distance(value: number, low: number, high: number) {
  return Math.max(low - value, value - high, 0)
}
// Keep hit areas stable when a spanning tile pushes another tile onto a new row.
function hit(gesture: Gesture, track: HTMLDivElement, marker: HTMLDivElement | null) {
  const rect = track.getBoundingClientRect()
  const x = gesture.x - rect.left
  const y = gesture.y - rect.top
  const width = rect.width
  const height = Math.max(rect.height, gesture.slots.at(-1)?.bottom ?? 0)
  if (marker) {
    const left = Math.max(0, Math.min(x - marker.offsetWidth / 2, width - marker.offsetWidth))
    const top = Math.max(0, Math.min(y - 16, height - marker.offsetHeight))
    marker.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
  }
  if (distance(x, 0, width) > 24 || distance(y, 0, height) > 24) return -1
  let best = Infinity
  let index = -1
  gesture.slots.forEach(({ left, top, right, bottom }, i) => {
    const d = distance(x, left, right) ** 2 + distance(y, top, bottom) ** 2
    if (d < best) {
      best = d
      index = i
    }
  })
  return index
}

function reorder<T>(items: readonly T[], from: number, to: number) {
  const next = [...items]
  const [picked] = next.splice(from, 1)
  next.splice(to, 0, picked)
  return next
}
const integer = (n: number, fallback: number) => (Number.isFinite(n) ? Math.max(1, Math.floor(n)) : fallback)

export function DragLayout<T>({
  items,
  rowKey,
  rowLabel,
  renderItem,
  onChange,
  columns = 3,
  minColumnWidth = 120,
  gap = 12,
  span,
  disabled,
  animated = true,
  empty = '暂无内容',
  className,
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: DragLayoutProps<T>) {
  const track = useFlow(animated)
  const marker = useRef<HTMLDivElement>(null)
  const hint = useId()
  const pointer = useRef<Gesture | null>(null)
  const frame = useRef(0)
  const skipClick = useRef(false)
  const restore = useRef<string | undefined>(undefined)
  const [pick, preview] = useState<Pick>()
  const [notice, announce] = useState('')
  const [available, setAvailable] = useState(0)
  const spacing = Number.isFinite(gap) ? Math.max(0, gap) : 12
  const fit = Math.floor((available + spacing) / (integer(minColumnWidth, 120) + spacing))
  const maximum = Math.min(24, integer(columns, 3))
  const count = available ? Math.max(1, Math.min(maximum, fit)) : maximum
  const keys = items.map((item) => String(rowKey(item)))
  const origin = pick ? keys.indexOf(pick.key) : -1
  const landing = pick && pick.target >= 0 && pick.target < items.length ? pick.target : origin
  const order = origin >= 0 ? reorder(keys, origin, landing) : keys
  const ranks = new Map(order.map((key, i) => [key, i]))
  const name = (i: number) => rowLabel?.(items[i]) ?? keys[i]
  const locked = disabled || items.length < 2

  useLayoutEffect(() => {
    const root = track.current!
    const measure = () => setAvailable(root.clientWidth)
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
    observer?.observe(root)
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  function finish(key?: string, to = -1) {
    const from = key === undefined ? -1 : keys.indexOf(key)
    pointer.current = null
    cancelAnimationFrame(frame.current)
    preview(undefined)
    if (locked || from < 0 || to < 0 || to >= items.length) {
      announce('已取消移动')
      return
    }
    restore.current = key
    announce(name(from) + '已放在第 ' + (to + 1) + ' 位')
    if (from !== to) onChange(reorder(items, from, to))
  }

  useLayoutEffect(() => {
    const drag = pointer.current
    if (
      (locked && (pick || drag)) ||
      (pick && origin < 0) ||
      (drag && (!ranks.has(drag.key) || items.length !== drag.slots.length))
    ) {
      finish()
      return
    }
    if (drag?.moving) hit(drag, track.current!, marker.current)
    if (restore.current !== undefined) {
      const slot = track.current?.children[keys.indexOf(restore.current)]
      slot?.querySelector<HTMLButtonElement>('.yuani-tile-grip')?.focus({ preventScroll: true })
      restore.current = undefined
    }
  })

  function update() {
    const drag = pointer.current
    if (!drag?.moving) return
    const target = hit(drag, track.current!, marker.current)
    preview((old) => (old?.pointer && old.target === target ? old : { key: drag.key, target, pointer: true }))
    const host = drag.scroll
    if (!host) return
    const bounds =
      host === document.scrollingElement
        ? { top: 0, bottom: window.innerHeight }
        : host.getBoundingClientRect()
    const top = host.scrollTop
    if (drag.y < bounds.top + 32) host.scrollTop -= 8
    else if (drag.y > bounds.bottom - 32) host.scrollTop += 8
    if (top !== host.scrollTop) frame.current = requestAnimationFrame(update)
  }
  function start(e: PointerEvent<HTMLButtonElement>, key: string) {
    if (locked || !e.isPrimary || e.button !== 0 || pointer.current) return
    skipClick.current = false
    const handle = e.currentTarget
    handle.focus({ preventScroll: true })
    handle.setPointerCapture(e.pointerId)
    pointer.current = {
      key,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pointerStart: [e.clientX, e.clientY],
      slots: Array.from(track.current!.children, (el) => box(el as HTMLElement)),
      scroll: scrollHost(handle),
      moving: false,
    }
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const drag = pointer.current
    if (drag?.id !== e.pointerId) return
    if (!drag.moving && Math.hypot(e.clientX - drag.pointerStart[0], e.clientY - drag.pointerStart[1]) < 4)
      return
    drag.moving = true
    skipClick.current = true
    drag.x = e.clientX
    drag.y = e.clientY
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(update)
  }
  function drop(e: PointerEvent<HTMLButtonElement>) {
    const drag = pointer.current
    if (drag?.id !== e.pointerId) return
    pointer.current = null
    if (!drag.moving) return
    drag.x = e.clientX
    drag.y = e.clientY
    finish(drag.key, hit(drag, track.current!, null))
  }
  function abort(e: PointerEvent<HTMLButtonElement>) {
    if (pointer.current?.id === e.pointerId) finish()
  }
  function choose(index: number) {
    if (locked) return
    if (pick) {
      finish(pick.key, index === origin ? landing : ranks.get(keys[index]))
    } else {
      preview({ key: keys[index], target: index, pointer: false })
      announce('已拾起' + name(index) + '，第 ' + (index + 1) + ' 位')
    }
  }

  function navigate(e: KeyboardEvent, index: number) {
    if (e.ctrlKey || e.altKey || e.metaKey || pointer.current || e.nativeEvent.isComposing) return
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) choose(index)
      return
    }
    if (!pick || index !== origin) return
    const grid = track.current!
    let next = landing
    if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = items.length - 1
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const rtl = getComputedStyle(grid).direction === 'rtl'
      next += (e.key === 'ArrowLeft') === rtl ? 1 : -1
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const boxes = Array.from(grid.children, (el) => box(el as HTMLElement))
      const { left, right, top } = boxes[origin]
      let best = Infinity
      boxes.forEach((slot, i) => {
        if (e.key === 'ArrowUp' ? slot.top >= top : slot.top <= top) return
        const score = Math.abs(top - slot.top) + distance((left + right) / 2, slot.left, slot.right)
        if (score < best) {
          best = score
          next = ranks.get(keys[i])!
        }
      })
    } else return
    e.preventDefault()
    e.stopPropagation()
    if (next < 0 || next >= items.length || next === landing) return
    preview({ ...pick, target: next })
    announce(name(index) + '，第 ' + (next + 1) + ' 位')
  }

  return (
    <div
      {...props}
      className={['yuani-drag-layout', className].filter(Boolean).join(' ')}
      data-animated={animated || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (pick || pointer.current)) {
          e.preventDefault()
          e.stopPropagation()
          restore.current = pick?.key
          finish()
        }
      }}
      onBlur={(e) => {
        if (pick && !pointer.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) finish()
      }}
    >
      <span id={hint} hidden>
        拖动标题移动。也可点按或用空格、回车拾起，方向键移动，Home 和 End 移至首尾，再次确认放下，Esc 取消。
      </span>
      <span role="status" className="yuani-drag-announcement">
        {notice}
      </span>
      <div
        className="yuani-tile-track"
        ref={track}
        role="list"
        aria-label={label}
        aria-labelledby={by}
        aria-disabled={disabled || undefined}
        style={{ gap: spacing, gridTemplateColumns: 'repeat(' + count + ', minmax(0,1fr))' }}
      >
        {items.map((item, i) => {
          const selected = i === origin
          const pos = ranks.get(keys[i])!
          return (
            <div
              key={keys[i]}
              role="listitem"
              className="yuani-tile-slot"
              style={{ order: pos, gridColumn: 'span ' + Math.min(count, integer(span?.(item) ?? 1, 1)) }}
            >
              <div
                className="yuani-tile"
                data-picked={selected || undefined}
                data-target={(pick && !selected && !pick.pointer) || undefined}
              >
                <button
                  className="yuani-tile-grip"
                  type="button"
                  disabled={locked}
                  aria-label={'移动' + name(i)}
                  aria-describedby={hint}
                  aria-pressed={selected}
                  onPointerDown={(e) => start(e, keys[i])}
                  onPointerMove={move}
                  onPointerUp={drop}
                  onPointerCancel={abort}
                  onLostPointerCapture={abort}
                  onKeyDown={(e) => navigate(e, i)}
                  onClick={(e) => {
                    if (skipClick.current && e.detail) {
                      skipClick.current = false
                      return
                    }
                    choose(i)
                  }}
                >
                  <span>{name(i)}</span>
                  {selected ? <b>{pos + 1}</b> : <GripHorizontal size={17} aria-hidden />}
                </button>
                <div className="yuani-tile-body">{renderItem(item, pos)}</div>
              </div>
            </div>
          )
        })}
      </div>
      {origin >= 0 && pick?.pointer && (
        <div
          ref={marker}
          aria-hidden
          className="yuani-tile-marker"
          data-outside={pick.target < 0 || undefined}
        >
          <Move size={14} />
          <span>{pick.target < 0 ? '松开取消' : name(origin) + ' · ' + (landing + 1)}</span>
        </div>
      )}
      {items.length === 0 && empty != null && empty !== false && (
        <div className="yuani-drag-empty">{empty}</div>
      )}
    </div>
  )
}
