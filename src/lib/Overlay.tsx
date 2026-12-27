import { useYuaniLocale } from './localeContext.ts'
import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { LoaderCircle, Maximize2, Minimize2, X } from 'lucide-react'
import { afterClose, openModal } from './dialog.ts'
import { overlayGesture, resetOverlay, type OverlayLimits } from './overlayGeometry.ts'

export type DialogCloseReason = 'backdrop' | 'escape' | 'close' | 'action'
export type SheetAction = { label: string; onSelect: () => void; danger?: boolean; disabled?: boolean }
export type DialogProps = OverlayLimits & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  onCloseError?: (error: unknown, reason: DialogCloseReason) => void
  onResize?: (size: { width: number; height: number }) => void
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
  closeOnEscape = true,
  width, height, minWidth, minHeight, maxWidth, maxHeight, onResize, onCloseError,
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
  const release = useRef<(() => void) | null>(null)
  const dimensions = { width, height, minWidth, maxWidth, minHeight, maxHeight }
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
      if (action) {
        setPending(true)
        await action.onSelect()
        if (guard.current !== token) return
      }
      onOpenChange(false)
    } catch (cause) {
      if (guard.current === token) {
        setError(true)
        onCloseError?.(cause, reason)
      }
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
    if (!open) return
    const reset = () => {
      release.current?.()
      resetOverlay(el, side, dimensions)
    }
    reset()
    if (!draggable && !resizable && !width && !height && !minWidth && !minHeight && !maxWidth && !maxHeight)
      return
    const host = el.closest('.device-frame') ?? document.documentElement
    let initialWidth = host.clientWidth
    const observer = new ResizeObserver(() => {
      if (initialWidth !== host.clientWidth) reset()
      initialWidth = host.clientWidth
    })
    observer.observe(host)
    window.addEventListener('resize', reset)
    return () => {
      release.current?.()
      observer.disconnect()
      window.removeEventListener('resize', reset)
    }
  }, [open, side, draggable, resizable, width, height, minWidth, minHeight, maxWidth, maxHeight])

  function report() {
    const el = panel.current
    if (el?.open) onResize?.({ width: el.offsetWidth, height: el.offsetHeight })
  }
  function restore(sizing: boolean) {
    const el = panel.current!
    if (sizing) {
      resetOverlay(el, side, dimensions)
      report()
    } else el.style.removeProperty('translate')
  }

  function keyboard(e: import('react').KeyboardEvent<HTMLElement>, sizing = false) {
    if (e.target !== e.currentTarget || pending || full || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Home') {
      e.preventDefault()
      restore(sizing)
      return
    }
    const step = e.shiftKey ? 48 : 12
    const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
    const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
    if (!(dx || dy) || (side && (side === 'bottom' ? dx : dy))) return
    e.preventDefault()
    overlayGesture(panel.current!, side, dimensions, sizing)(dx, dy)
    if (sizing) report()
  }

  function manipulate(e: import('react').PointerEvent<HTMLElement>, sizing = false) {
    if (
      full || pending || !e.isPrimary || e.button !== 0 ||
      (!sizing && (side || !draggable || (e.target as Element).closest('button,a,input,select,textarea,[contenteditable]')))
    ) return
    const target = e.currentTarget
    const el = panel.current!
    const apply = overlayGesture(el, side, dimensions, sizing)
    const x = e.clientX, y = e.clientY, pointer = e.pointerId
    e.preventDefault()
    target.setPointerCapture(pointer)
    target.dataset.dragging = ''
    function move(event: PointerEvent) {
      if (event.pointerId === pointer) apply(event.clientX - x, event.clientY - y)
    }
    function clear() {
      delete target.dataset.dragging
      target.removeEventListener('pointermove', move)
      target.removeEventListener('lostpointercapture', finish)
      if (target.hasPointerCapture(pointer)) target.releasePointerCapture(pointer)
      release.current = null
    }
    function finish(event: PointerEvent) {
      if (event.pointerId !== pointer) return
      clear()
      if (sizing) report()
    }
    release.current = clear
    target.addEventListener('pointermove', move)
    target.addEventListener('lostpointercapture', finish)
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
        if (closeOnEscape) void close('escape')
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
            tabIndex={!side && !full && draggable ? 0 : undefined}
            role={!side && !full && draggable ? 'group' : undefined}
            aria-label={!side && !full && draggable ? t('方向键移动窗口，Home 居中') : undefined}
            onKeyDown={!side && draggable ? (e) => keyboard(e) : undefined}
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
                disabled={pending}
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
              aria-disabled={pending || undefined}
              onClick={() => void close('close')}
            >
              {pending ? <LoaderCircle size={18} className="yuani-overlay-pending" aria-hidden /> : <X size={18} aria-hidden />}
            </button>
          </div>
          <div ref={body} className="yuani-overlay-body" inert={pending || undefined}>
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
          </div>
          {error && <div className="yuani-overlay-error" role="alert">{t('操作未完成，请重试')}</div>}
          {footer != null && <div className="yuani-overlay-footer" inert={pending || undefined}>{footer}</div>}
          {!full && resizable && (
            <button
              type="button"
              className="yuani-overlay-resize"
              data-edge={side}
              disabled={pending}
              aria-label={t(side === 'bottom' ? '上下键调整高度，Home 还原' : side ? '左右键调整宽度，Home 还原' : '方向键调整窗口大小，Home 还原')}
              title={t('拖动或用方向键调整大小，双击还原')}
              onKeyDown={(e) => keyboard(e, true)}
              onPointerDown={(e) => manipulate(e, true)}
              onDoubleClick={() => restore(true)}
              onClick={(e) => { if (!e.detail) restore(true) }}
            />
          )}
        </div>
      )}
    </dialog>
  )
}
