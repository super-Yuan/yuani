import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import type { DragOptions } from './SortableList.tsx'

export type PlanProps = DragOptions
type Point = { x: number; y: number }
type Gesture<T> = Point & {
  data: T
  handle: HTMLButtonElement
  pointerId: number
  moving: boolean
}

// Track the pointer independently of React renders. At an edge, a stationary
// pointer still needs a fresh hit test as the content scrolls underneath it.
export function usePlanDrag<T>(
  allowed: (data: T) => boolean,
  update: (data: T, point: Point, commit: boolean) => void,
  clear: () => void,
  leftInset = 0,
) {
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<Gesture<T> | null>(null)
  const frame = useRef(0)
  const ignoreClick = useRef(false)
  const latest = useRef(update)
  function cancel() {
    if (!drag.current) return
    drag.current = null
    cancelAnimationFrame(frame.current)
    clear()
  }
  useLayoutEffect(() => {
    latest.current = update
    const active = drag.current
    if (active && (!active.handle.isConnected || !allowed(active.data))) cancel()
  })
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])
  function render() {
    const el = viewport.current
    const active = drag.current
    if (!el || !active) return
    const box = el.getBoundingClientRect()
    const { x, y } = active
    const edge = (v: number, min: number, max: number) => (v < min + 24 ? -7 : v > max - 24 ? 7 : 0)
    const { scrollLeft, scrollTop } = el
    if (x >= box.left - 24 && x <= box.right + 24 && y >= box.top - 24 && y <= box.bottom + 24) {
      el.scrollLeft += edge(x, box.left + leftInset, box.right)
      el.scrollTop += edge(y, box.top, box.bottom)
    }
    latest.current(active.data, active, false)
    if (scrollLeft !== el.scrollLeft || scrollTop !== el.scrollTop)
      frame.current = requestAnimationFrame(render)
  }
  function start(e: PointerEvent, data: T, handle: HTMLButtonElement) {
    if (drag.current || !allowed(data) || !e.isPrimary || e.button !== 0) return
    // A mouse press on the card body would otherwise move focus back to the
    // document after this handler, so Escape would never reach the board.
    if (!handle.contains(e.target as Node)) e.preventDefault()
    handle.focus({ preventScroll: true })
    handle.setPointerCapture(e.pointerId)
    ignoreClick.current = false
    drag.current = { data, x: e.clientX, y: e.clientY, pointerId: e.pointerId, handle, moving: false }
  }
  function onPointerMove(e: PointerEvent) {
    const active = drag.current
    if (!active || active.pointerId !== e.pointerId) return
    if (!active.moving && Math.hypot(active.x - e.clientX, active.y - e.clientY) < 4) return
    active.x = e.clientX
    active.y = e.clientY
    active.moving = ignoreClick.current = true
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(render)
  }
  function onPointerUp(e: PointerEvent) {
    const active = drag.current
    if (!active || active.pointerId !== e.pointerId) return
    drag.current = null
    cancelAnimationFrame(frame.current)
    if (active.moving) update(active.data, { x: e.clientX, y: e.clientY }, true)
  }
  function abort(e: PointerEvent) {
    if (drag.current?.pointerId === e.pointerId) cancel()
  }
  return {
    viewport,
    start,
    cancel,
    drag,
    ignoreClick,
    events: { onPointerMove, onPointerUp, onPointerCancel: abort, onLostPointerCapture: abort },
  }
}
