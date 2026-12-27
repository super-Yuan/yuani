import { cloneElement, useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { ActionTrigger } from './Dropdown.tsx'
import { anchorPopover } from './popover.ts'

export type PopoverProps = ActionTrigger & {
  title?: ReactNode
  content: ReactNode | ((close: () => void) => ReactNode)
  trigger?: 'click' | 'hover'
  width?: number
  'aria-label'?: string
}

export function Popover({
  children,
  title,
  content,
  trigger = 'click',
  width = 296,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
  style,
  'aria-label': label,
}: PopoverProps) {
  const uid = useId()
  const buttonId = children.props.id ?? uid + '-anchor'
  const host = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const arrow = useRef<HTMLSpanElement>(null)
  const body = useRef<HTMLSpanElement>(null)
  const leave = useRef<number>(undefined)
  const peeking = useRef(false)
  const [local, show] = useState(defaultOpen)
  const blocked = !!(disabled || children.props.disabled)
  const open = !blocked && (controlled ?? local)
  const hover = trigger === 'hover'
  const callback = useRef(onOpenChange)
  const size = Number.isFinite(width) && width > 0 ? width : 296
  useLayoutEffect(() => {
    callback.current = onOpenChange
  }, [onOpenChange])
  const change = useCallback(
    (next: boolean) => {
      clearTimeout(leave.current)
      if (!next) peeking.current = false
      if (controlled === undefined) show(next)
      callback.current?.(next)
    },
    [controlled],
  )

  const close = useCallback(() => {
    host.current?.querySelector('button')?.focus({ preventScroll: true })
    change(false)
  }, [change])

  useLayoutEffect(() => {
    const el = panel.current!
    const button = host.current!.querySelector('button')
    if (!open || !button) {
      if (el.hidePopover && el.matches(':popover-open')) el.hidePopover()
      if (blocked) show(false)
      peeking.current = false
      return
    }
    // Recompute available space if the card contents change while it is open.
    const tip = arrow.current!
    const contents = body.current!
    const place = () => {
      el.style.removeProperty('max-height')
      return anchorPopover(button, el, () => change(false), { width: size, maxHeight: 440 })
    }
    let release = place()
    const align = () => {
      tip.style.left =
        Math.max(14, Math.min(el.offsetWidth - 14, parseFloat(el.style.transformOrigin))) + 'px'
    }
    const mutation = new MutationObserver(align)
    mutation.observe(el, { attributes: true, attributeFilter: ['style'] })
    align()
    let height = contents.offsetHeight
    const resize = new ResizeObserver(() => {
      const next = contents.offsetHeight
      if (next !== height) {
        height = next
        release()
        release = place()
      }
    })
    resize.observe(contents)
    if (!peeking.current) el.focus({ preventScroll: true })

    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return
      e.preventDefault()
      if (host.current?.contains(document.activeElement)) close()
      else change(false)
    }
    document.addEventListener('keydown', escape)
    return () => {
      clearTimeout(leave.current)
      resize.disconnect()
      mutation.disconnect()
      release()
      document.removeEventListener('keydown', escape)
    }
  }, [open, blocked, change, close, size])

  function preview() {
    clearTimeout(leave.current)
    if (!hover || blocked || open) return
    peeking.current = true
    change(true)
  }

  function unpreview() {
    clearTimeout(leave.current)
    if (!hover || !peeking.current) return
    leave.current = window.setTimeout(() => {
      if (
        !panel.current?.contains(document.activeElement) &&
        !host.current?.querySelector('button:focus-visible')
      )
        change(false)
    }, 170)
  }

  return (
    <span
      ref={host}
      className={['yuani-action-anchor', className].filter(Boolean).join(' ')}
      style={style}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') preview()
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') unpreview()
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape' && !e.defaultPrevented && !e.nativeEvent.isComposing) {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
    >
      {cloneElement(children, {
        id: buttonId,
        type: 'button',
        disabled: blocked,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': uid,
        onFocus(event) {
          children.props.onFocus?.(event)
          if (!event.defaultPrevented && event.currentTarget.matches(':focus-visible')) preview()
        },
        onClick(event) {
          children.props.onClick?.(event)
          if (event.defaultPrevented || blocked) return
          if (open && peeking.current) {
            peeking.current = false
            clearTimeout(leave.current)
            panel.current?.focus({ preventScroll: true })
          } else change(!open)
        },
      })}
      <span
        id={uid}
        ref={panel}
        tabIndex={-1}
        role="dialog"
        popover="manual"
        inert={!open}
        aria-label={label}
        aria-labelledby={label ? undefined : title != null ? uid + '-title' : buttonId}
        className="yuani-action-popup yuani-popconfirm yuani-popover"
        data-open={open || undefined}
        onClick={(event) => event.stopPropagation()}
        onPointerEnter={() => clearTimeout(leave.current)}
      >
        <span className="yuani-popconfirm-arrow" ref={arrow} aria-hidden />
        <span className="yuani-popover-scroll">
          <span ref={body} className="yuani-popover-body">
            {title != null && (
              <strong id={uid + '-title'} className="yuani-popover-title">
                {title}
              </strong>
            )}
            {typeof content === 'function' ? content(close) : content}
          </span>
        </span>
      </span>
    </span>
  )
}
