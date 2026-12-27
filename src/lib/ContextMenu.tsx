import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react'
import { MenuOptions, type DropdownItem } from './Dropdown.tsx'

export type ContextMenuItem = DropdownItem
export type ContextMenuProps = {
  children: ReactNode
  items: readonly ContextMenuItem[]
  activeValue?: string
  onSelect?: (value: string) => void
  onOpenChange?: (open: boolean) => void
  /** Also make the surface a button for click and Enter/Space activation. */
  openOnClick?: boolean
  disabled?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  className?: string
  style?: CSSProperties
  ref?: Ref<HTMLDivElement>
}
type Point = { x: number; y: number }

// In a zoomed viewport the visual edges need not coincide with the layout viewport.
function position(menu: HTMLElement, at: Point) {
  const viewport = window.visualViewport
  const left = (viewport?.offsetLeft ?? 0) + 8,
    top = (viewport?.offsetTop ?? 0) + 8
  const right = left + (viewport?.width ?? document.documentElement.clientWidth) - 16
  const bottom = top + (viewport?.height ?? window.innerHeight) - 16
  const width = Math.min(212, Math.max(1, right - left))
  menu.style.width = width + 'px'
  menu.style.maxHeight = Math.max(1, Math.min(326, bottom - top - 2)) + 'px'
  const height = menu.offsetHeight
  const above = at.y + height + 5 > bottom && at.y - top > bottom - at.y
  const before = at.x + width + 5 > right && at.x - left > right - at.x
  menu.style.left = Math.max(left, Math.min(right - width, before ? at.x - width - 5 : at.x + 5)) + 'px'
  menu.style.top = Math.max(top, Math.min(bottom - height, above ? at.y - height - 5 : at.y + 5)) + 'px'
  menu.dataset.side = above ? 'top' : 'bottom'
  menu.style.transformOrigin = (before ? 'right ' : 'left ') + (above ? 'bottom' : 'top')
}

export function ContextMenu({
  children,
  items,
  activeValue,
  onSelect,
  onOpenChange,
  openOnClick = false,
  disabled = false,
  'aria-label': label,
  'aria-labelledby': by,
  className,
  style,
  ref,
}: ContextMenuProps) {
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const hold = useRef<(Point & { timer: number }) | null>(null)
  const held = useRef(false)
  const [anchor, setAnchor] = useState<Point>()
  const blocked = disabled || !items.some((item) => !item.disabled)
  const open = !!anchor && !blocked
  const previous = useRef(false)
  useImperativeHandle(ref, () => host.current!, [])
  function stopTimer() {
    if (hold.current) window.clearTimeout(hold.current.timer)
    hold.current = null
  }
  function show(at?: Point) {
    if (blocked) return
    const trigger = host.current!
    const current = document.activeElement
    opener.current = current instanceof HTMLElement && trigger.contains(current) ? current : trigger
    const rect = opener.current.getBoundingClientRect()
    setAnchor(at ?? { x: rect.left + Math.min(18, rect.width / 2), y: rect.bottom })
  }
  function close() {
    const trigger = opener.current
    ;(trigger?.isConnected ? trigger : host.current)?.focus({ preventScroll: true })
    setAnchor(undefined)
  }
  useLayoutEffect(() => {
    if (previous.current !== open) {
      previous.current = open
      onOpenChange?.(open)
    }
  }, [open, onOpenChange])
  useLayoutEffect(() => stopTimer, [blocked])
  useLayoutEffect(() => {
    const menu = panel.current!
    if (!open || !anchor) {
      if (menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover()
      if (blocked && anchor) setAnchor(undefined)
      return
    }
    if (menu.showPopover && !menu.matches(':popover-open')) menu.showPopover()
    const viewport = window.visualViewport
    const place = () => position(menu, anchor)
    place()
    const first =
      menu.querySelector<HTMLButtonElement>('button[aria-current=true]:enabled') ??
      menu.querySelector<HTMLButtonElement>('button:enabled')
    first?.focus({ preventScroll: true })
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
    observer?.observe(menu)
    function outside(event: Event) {
      if (!event.composedPath().includes(menu) && !event.composedPath().includes(host.current!))
        setAnchor(undefined)
    }
    function scroll(event: Event) {
      if (!event.composedPath().includes(menu)) close()
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    document.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', place)
    viewport?.addEventListener('resize', place)
    viewport?.addEventListener('scroll', place)
    return () => {
      observer?.disconnect()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
      document.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', place)
      viewport?.removeEventListener('resize', place)
      viewport?.removeEventListener('scroll', place)
    }
  }, [anchor, open, blocked])
  return (
    <>
      <div
        ref={host}
        role={openOnClick ? 'button' : 'group'}
        tabIndex={blocked ? -1 : 0}
        aria-label={label ?? (by ? undefined : '快捷操作')}
        aria-labelledby={by}
        aria-controls={id}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-disabled={blocked || undefined}
        className={['yuani-context-target', className].filter(Boolean).join(' ')}
        style={style}
        onContextMenu={(event) => {
          if (blocked || event.defaultPrevented) return
          event.preventDefault()
          event.stopPropagation()
          stopTimer()
          if (!held.current)
            show(event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : undefined)
        }}
        onPointerDown={(event) => {
          stopTimer()
          held.current = false
          if (blocked || !event.isPrimary || event.button !== 0 || event.pointerType === 'mouse') return
          const x = event.clientX,
            y = event.clientY
          hold.current = {
            x,
            y,
            timer: window.setTimeout(() => {
              hold.current = null
              held.current = true
              show({ x, y })
            }, 500),
          }
        }}
        onPointerMove={(event) => {
          const origin = hold.current
          if (origin && Math.hypot(origin.x - event.clientX, origin.y - event.clientY) > 10) stopTimer()
        }}
        onPointerUp={stopTimer}
        onPointerCancel={stopTimer}
        onPointerLeave={stopTimer}
        onClickCapture={(event) => {
          // A long press can be followed by a synthetic click on the underlying card.
          if (!held.current || !event.detail) return
          held.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
        onClick={(event) => {
          if (blocked || event.defaultPrevented) return
          if (open) {
            setAnchor(undefined)
            return
          }
          if (openOnClick) show(event.detail ? { x: event.clientX, y: event.clientY } : undefined)
        }}
        onKeyDown={(event) => {
          if (blocked || event.defaultPrevented || event.nativeEvent.isComposing) return
          if (
            event.key === 'ContextMenu' ||
            (event.shiftKey && event.key === 'F10') ||
            (openOnClick && (event.key === 'Enter' || event.key === ' '))
          ) {
            event.preventDefault()
            event.stopPropagation()
            if (!event.repeat) show()
          }
        }}
      >
        {children}
      </div>
      <div
        id={id}
        ref={panel}
        popover="manual"
        role="menu"
        inert={!open}
        aria-label={label ?? (by ? undefined : '快捷操作')}
        aria-labelledby={by}
        className="yuani-action-popup yuani-dropdown yuani-context-menu"
        data-open={open || undefined}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            close()
          } else if (event.key === 'Tab') close()
        }}
      >
        <MenuOptions items={items} activeValue={activeValue} onSelect={onSelect} close={close} />
      </div>
    </>
  )
}
