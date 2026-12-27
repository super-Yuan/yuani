import { useYuaniLocale } from './localeContext.ts'
import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Maximize2, Minimize2, X } from 'lucide-react'
import { afterClose, openModal } from './dialog.ts'

export type DialogCloseReason = 'backdrop' | 'escape' | 'close' | 'action'
export type SheetAction = { label: string; onSelect: () => void; danger?: boolean; disabled?: boolean }
export type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  closeOnBackdrop?: boolean
  beforeClose?: (reason: DialogCloseReason) => boolean | Promise<boolean>
  fullscreen?: boolean
  maximizable?: boolean
  draggable?: boolean
  resizable?: boolean
  onFullscreenChange?: (full: boolean) => void
  initialFocus?: RefObject<HTMLElement | null>
  className?: string
}

export type DrawerProps = DialogProps & {
  side?: 'right' | 'left' | 'bottom'
  actions?: readonly SheetAction[]
}

export function Dialog(props: DialogProps) {
  return <Surface {...props} />
}

export function Drawer({ side = 'right', ...props }: DrawerProps) {
  return <Surface {...props} side={side} />
}

function Surface({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  closeOnBackdrop = true,
  initialFocus,
  className,
  side,
  actions,
  beforeClose,
  fullscreen,
  maximizable,
  draggable,
  resizable,
  onFullscreenChange,
}: DrawerProps) {
  const { t } = useYuaniLocale()
  const id = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const backdropPress = useRef(false)
  const [retained, retain] = useState(false)
  const present = open || retained
  const [maximized, maximize] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const full = !side && (fullscreen ?? maximized)
  const guard = useRef<symbol | null>(null)
  async function close(reason: DialogCloseReason, action?: SheetAction) {
    if (guard.current || !open) return
    const token = Symbol()
    guard.current = token
    setError(false)
    try {
      if (beforeClose) {
        setPending(true)
        if (!(await beforeClose(reason)) || token !== guard.current) return
      }
      action?.onSelect()
      onOpenChange(false)
    } catch {
      if (guard.current === token) setError(true)
    } finally {
      if (guard.current === token) {
        guard.current = null
        setPending(false)
      }
    }
  }
  useLayoutEffect(() => {
    setError(false)
    setPending(false)
    if (!open) maximize(false)
    return () => {
      guard.current = null
    }
  }, [open])

  useLayoutEffect(() => {
    const el = panel.current!
    if (!open || side || !(draggable || resizable)) return
    const reset = () => {
      el.style.removeProperty('translate')
      el.style.removeProperty('width')
      el.style.removeProperty('height')
    }
    reset()
    const host = el.closest('.device-frame') ?? document.documentElement
    let width = host.clientWidth
    const observer = new ResizeObserver(() => {
      if (width !== host.clientWidth) reset()
      width = host.clientWidth
    })
    observer.observe(host)
    window.addEventListener('resize', reset)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reset)
    }
  }, [open, side, draggable, resizable])

  function manipulate(e: import('react').PointerEvent<HTMLElement>, sizing = false) {
    if (
      side ||
      full ||
      !e.isPrimary ||
      e.button !== 0 ||
      (!sizing &&
        (!draggable || (e.target as Element).closest('button,a,input,select,textarea,[contenteditable]')))
    )
      return
    const el = panel.current!
    const target = e.currentTarget
    const rect = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const left = parseFloat(style.getPropertyValue('--preview-left')) || 0
    const right =
      document.documentElement.clientWidth - (parseFloat(style.getPropertyValue('--preview-right')) || 0)
    const bottom = window.innerHeight
    const x = e.clientX,
      y = e.clientY
    e.preventDefault()
    target.setPointerCapture(e.pointerId)
    function move(event: PointerEvent) {
      const dx = event.clientX - x,
        dy = event.clientY - y
      if (sizing) {
        el.style.width = Math.min(right - rect.left, Math.max(272, rect.width + dx)) + 'px'
        el.style.height = Math.min(bottom - rect.top, Math.max(168, rect.height + dy)) + 'px'
      }
      const w = el.offsetWidth,
        h = el.offsetHeight
      const l = Math.max(left, Math.min(right - w, rect.left + (sizing ? 0 : dx)))
      const t = Math.max(0, Math.min(bottom - h, rect.top + (sizing ? 0 : dy)))
      el.style.translate = l - (right + left - w) / 2 + 'px ' + (t - (bottom - h) / 2) + 'px'
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('lostpointercapture', () => target.removeEventListener('pointermove', move), {
      once: true,
    })
  }

  useLayoutEffect(() => {
    const el = panel.current!
    // The backdrop also receives wheel events above a nested scrollable app shell.
    function stopScroll(event: WheelEvent) {
      if (event.target === el) event.preventDefault()
    }
    el.addEventListener('wheel', stopScroll, { passive: false })
    return () => {
      el.removeEventListener('wheel', stopScroll)
      el.close()
    }
  }, [])

  useLayoutEffect(() => {
    const el = panel.current!
    if (open && !el.open) {
      openModal(el)
      retain(true)
      if (body.current) body.current.scrollTop = 0
      const focus = initialFocus?.current
      if (focus && el.contains(focus)) focus.focus()
    } else if (!open && el.open) {
      el.close()
    }
  }, [open, initialFocus])

  return (
    <dialog
      ref={panel}
      className={['yuani-dialog', 'yuani-overlay', className].filter(Boolean).join(' ')}
      data-side={side}
      data-fullscreen={full || undefined}
      aria-busy={pending || undefined}
      aria-labelledby={present ? id : undefined}
      aria-describedby={present && description != null ? id + '-description' : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        void close('escape')
      }}
      onClose={(event) => {
        // Native close events are queued. A rapid reopen supersedes an earlier close.
        if (event.target !== event.currentTarget || event.currentTarget.open) return
        if (open) onOpenChange(false)
        void afterClose(event.currentTarget, () => retain(false))
      }}
      onPointerDown={(event) => {
        backdropPress.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (closeOnBackdrop && backdropPress.current && event.target === event.currentTarget)
          void close('backdrop')
        backdropPress.current = false
      }}
    >
      {present && (
        <div className="yuani-overlay-shell">
          <div
            className="yuani-overlay-head"
            data-movable={(!side && !full && draggable) || undefined}
            onPointerDown={(e) => manipulate(e)}
          >
            <div>
              <h2 className="yuani-overlay-title" id={id}>
                {title}
              </h2>
              {description != null && (
                <div id={id + '-description'} className="yuani-overlay-description">
                  {description}
                </div>
              )}
            </div>
            {!side && maximizable && (
              <button
                type="button"
                className="yuani-overlay-close yuani-overlay-max"
                aria-label={t(full ? '还原窗口' : '全屏')}
                onClick={() => {
                  if (fullscreen === undefined) maximize(!full)
                  onFullscreenChange?.(!full)
                }}
              >
                {full ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
              </button>
            )}
            <button
              type="button"
              className="yuani-overlay-close"
              aria-label={t('关闭')}
              disabled={pending}
              onClick={() => void close('close')}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          <div ref={body} className="yuani-overlay-body">
            {children}
            {!!actions?.length && (
              <div className="yuani-sheet-actions">
                {actions.map((action, i) => (
                  <button
                    type="button"
                    key={i}
                    data-danger={action.danger || undefined}
                    disabled={pending || action.disabled}
                    onClick={() => void close('action', action)}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
            {error && <div role="alert">{t('操作未完成，请重试')}</div>}
          </div>
          {!side && !full && resizable && (
            <span className="yuani-overlay-resize" aria-hidden onPointerDown={(e) => manipulate(e, true)} />
          )}
          {footer != null && <div className="yuani-overlay-footer">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}
