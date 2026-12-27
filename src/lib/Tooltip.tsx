import {
  cloneElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { watchAnchor } from './popover.ts'

type Side = 'top' | 'bottom' | 'left' | 'right'
export type TooltipProps = {
  children: ReactElement<{ 'aria-describedby'?: string }>
  content: ReactNode
  placement?: Side
  delay?: number
  hideDelay?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: 'hover' | 'click' | 'manual'
  followCursor?: boolean
  arrow?: boolean
  disabled?: boolean
  className?: string
}

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
const clamp = (n: number, max: number, min = 8) => Math.max(min, Math.min(n, max))
const visibleTips = new WeakMap<Document, () => void>()

// Center on the anchor, then adjust the arrow independently when clamped to an edge.
function place(anchor: HTMLElement, tip: HTMLElement, preferred: Side, cursor?: DOMRect) {
  const r = cursor ?? anchor.getBoundingClientRect()
  const viewport = window.visualViewport
  const minX = viewport?.offsetLeft ?? 0
  const minY = viewport?.offsetTop ?? 0
  const w = minX + (viewport?.width ?? document.documentElement.clientWidth)
  const h = minY + (viewport?.height ?? window.innerHeight)
  tip.style.maxWidth = Math.max(1, Math.min(272, w - minX - 16)) + 'px'
  const tw = tip.offsetWidth,
    th = tip.offsetHeight
  const free = { top: r.top - minY, bottom: h - r.bottom, left: r.left - minX, right: w - r.right }
  const need = (s: Side) => (s === 'top' || s === 'bottom' ? th : tw) + 18
  const order: Side[] = [preferred, opposite[preferred], 'top', 'bottom', 'right', 'left']
  const side = order.find((s) => free[s] >= need(s)) ?? (free.top > free.bottom ? 'top' : 'bottom')
  const x = r.left + r.width / 2,
    y = r.top + r.height / 2
  const left = clamp(
    side === 'left' ? r.left - tw - 9 : side === 'right' ? r.right + 9 : x - tw / 2,
    w - tw - 8,
    minX + 8,
  )
  const top = clamp(
    side === 'top' ? r.top - th - 9 : side === 'bottom' ? r.bottom + 9 : y - th / 2,
    h - th - 8,
    minY + 8,
  )
  tip.dataset.side = side
  tip.style.left = left + 'px'
  tip.style.top = top + 'px'
  tip.style.setProperty('--yuani-tip-x', clamp(x - left, tw - 12, 12) + 'px')
  tip.style.setProperty('--yuani-tip-y', clamp(y - top, th - 12, 12) + 'px')
}

export function Tooltip({
  children,
  content,
  placement = 'top',
  delay = 300,
  hideDelay = 110,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  trigger = 'hover',
  followCursor = false,
  arrow = true,
  disabled = false,
  className,
}: TooltipProps) {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const timer = useRef<number>(undefined)
  const cursor = useRef<DOMRect | undefined>(undefined)
  const frame = useRef<number | undefined>(undefined)
  const [visible, setVisible] = useState(defaultOpen)
  const open = (controlled ?? visible) && !disabled
  const current = useRef({ open, disabled, controlled, onOpenChange })
  current.current = { open, disabled, controlled, onOpenChange }
  const follow = followCursor && trigger === 'hover'
  function change(next: boolean, wait = 0) {
    clearTimeout(timer.current)
    function commit() {
      const state = current.current
      if (state.disabled || state.open === next) return
      if (state.controlled === undefined) {
        state.open = next
        setVisible(next)
      }
      state.onOpenChange?.(next)
    }
    if (wait > 0) timer.current = window.setTimeout(commit, wait)
    else commit()
  }
  function hide() { change(false) }
  function point(x: number, y: number) {
    cursor.current = new DOMRect(x, y, 0, 0)
    if (!open || frame.current !== undefined) return
    frame.current = requestAnimationFrame(() => {
      frame.current = undefined
      if (current.current.open && anchor.current && bubble.current)
        place(anchor.current, bubble.current, placement, cursor.current)
    })
  }
  useLayoutEffect(() => {
    if (disabled) setVisible(false)
    if (!follow) cursor.current = undefined
    return () => {
      clearTimeout(timer.current)
      if (frame.current !== undefined) cancelAnimationFrame(frame.current)
      frame.current = undefined
    }
  }, [disabled, follow, trigger, open, placement])
  useLayoutEffect(() => {
    const host = anchor.current!,
      el = bubble.current!
    if (!open) return
    const viewport = window.visualViewport
    const doc = host.ownerDocument
    visibleTips.get(doc)?.()
    visibleTips.set(doc, hide)
    el.showPopover?.()
    function update() {
      const box = host.getBoundingClientRect()
      const x = viewport?.offsetLeft ?? 0
      const y = viewport?.offsetTop ?? 0
      if (
        !host.getClientRects().length ||
        box.bottom <= y ||
        box.top >= y + (viewport?.height ?? window.innerHeight) ||
        box.right <= x ||
        box.left >= x + (viewport?.width ?? window.innerWidth)
      )
        return hide()
      place(host, el, placement, follow ? cursor.current : undefined)
    }
    function outside(e: Event) {
      if (trigger !== 'manual' && !e.composedPath().includes(host)) hide()
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return
      e.preventDefault()
      e.stopPropagation()
      hide()
    }
    update()
    const stop = watchAnchor(host, update, hide)
    const observer = new ResizeObserver(update)
    observer.observe(el)
    viewport?.addEventListener('resize', update)
    viewport?.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    document.addEventListener('scroll', update, true)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    document.addEventListener('keydown', escape, true)
    return () => {
      if (visibleTips.get(doc) === hide) visibleTips.delete(doc)
      stop()
      observer.disconnect()
      viewport?.removeEventListener('resize', update)
      viewport?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('scroll', update, true)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
      document.removeEventListener('keydown', escape, true)
      if (el.isConnected) el.hidePopover?.()
    }
  }, [open, placement, trigger, follow])

  return (
    <span
      ref={anchor}
      className={['yuani-tip-anchor', className].filter(Boolean).join(' ')}
      onPointerEnter={(e) => {
        if (trigger !== 'hover' || e.pointerType === 'touch') return
        if (follow) point(e.clientX, e.clientY)
        change(true, delay)
      }}
      onPointerMove={(e) => {
        if (follow && e.pointerType !== 'touch' && !bubble.current?.contains(e.target as Node))
          point(e.clientX, e.clientY)
      }}
      onPointerLeave={(e) => {
        if (trigger !== 'hover' || e.pointerType === 'touch') return
        clearTimeout(timer.current)
        if (!anchor.current?.querySelector(':focus-visible')) change(false, hideDelay)
      }}
      onPointerDown={(e) => {
        if (trigger !== 'hover') return
        cursor.current = undefined
        if (e.pointerType === 'touch') change(!open)
        else hide()
      }}
      onClick={(e) => {
        if (trigger === 'click' && !bubble.current?.contains(e.target as Node)) change(!open)
      }}
      onFocus={(e) => {
        if (trigger === 'hover' && e.target.matches(':focus-visible')) {
          cursor.current = undefined
          change(true)
        }
      }}
      onBlur={() => { if (trigger !== 'manual') hide() }}
    >
      {disabled
        ? children
        : cloneElement(children, {
            'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
          })}
      <span
        id={id}
        ref={bubble}
        popover="manual"
        role="tooltip"
        data-open={open || undefined}
        data-arrow={arrow ? undefined : 'hidden'}
        data-follow={follow || undefined}
        className="yuani-tooltip"
        onPointerEnter={() => clearTimeout(timer.current)}
      >
        {content}
      </span>
    </span>
  )
}
