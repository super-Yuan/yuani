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
  disabled?: boolean
  className?: string
}

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
const clamp = (n: number, max: number, min = 8) => Math.max(min, Math.min(n, max))
const visibleTips = new WeakMap<Document, () => void>()

// Center on the anchor, then adjust the arrow independently when clamped to an edge.
function place(anchor: HTMLElement, tip: HTMLElement, preferred: Side) {
  const r = anchor.getBoundingClientRect()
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
  disabled = false,
  className,
}: TooltipProps) {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)
  const timer = useRef<number>(undefined)
  const [visible, setVisible] = useState(false)
  const open = visible && !disabled
  function show(wait = 0) {
    clearTimeout(timer.current)
    if (disabled) return
    if (wait > 0) timer.current = window.setTimeout(() => setVisible(true), wait)
    else setVisible(true)
  }
  function hide() {
    clearTimeout(timer.current)
    setVisible(false)
  }
  useLayoutEffect(() => {
    if (disabled) hide()
    return () => clearTimeout(timer.current)
  }, [disabled])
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
      place(host, el, placement)
    }
    function outside(e: Event) {
      if (!e.composedPath().includes(host)) hide()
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
  }, [open, placement])

  return (
    <span
      ref={anchor}
      className={['yuani-tip-anchor', className].filter(Boolean).join(' ')}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') show(delay)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'touch') return
        clearTimeout(timer.current)
        if (!anchor.current?.querySelector(':focus-visible')) timer.current = window.setTimeout(hide, 110)
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') open ? hide() : show()
        else hide()
      }}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) show()
      }}
      onBlur={hide}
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
        className="yuani-tooltip"
        onPointerEnter={() => clearTimeout(timer.current)}
      >
        {content}
      </span>
    </span>
  )
}
