import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Button } from './Elements.tsx'
import { afterClose, openModal } from './dialog.ts'

type Side = 'top' | 'right' | 'bottom' | 'left'
export type TourStep = {
  target?: RefObject<HTMLElement | null>
  title: ReactNode
  description?: ReactNode
  placement?: Side
}
export type TourProps = {
  steps: readonly TourStep[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onStepChange?: (index: number) => void
  onFinish?: () => void
  className?: string
  style?: CSSProperties
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(n, max))
}

// Only reveal a step if a scroll container or the viewport actually clips it.
function reveal(target: HTMLElement) {
  const rect = target.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  let clipped =
    rect.top < 0 || rect.bottom > window.innerHeight || rect.left < 0 || rect.right > window.innerWidth
  for (let box = target.parentElement; box && !clipped; box = box.parentElement) {
    const style = getComputedStyle(box)
    const edge = box.getBoundingClientRect()
    clipped =
      (style.overflowY !== 'visible' && (rect.top < edge.top || rect.bottom > edge.bottom)) ||
      (style.overflowX !== 'visible' && (rect.left < edge.left || rect.right > edge.right))
  }
  if (clipped) target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
}

function placeTour(
  layer: HTMLDialogElement,
  spot: HTMLDivElement,
  card: HTMLDivElement,
  rect: DOMRect | undefined,
  preferred?: Side,
) {
  const margin = 12,
    gap = 16,
    pad = 6
  const w = layer.clientWidth,
    h = layer.clientHeight
  const cw = card.offsetWidth
  const ch = card.firstElementChild!.scrollHeight
  let left = (w - cw) / 2,
    top = (h - ch) / 2
  let maxHeight = h - margin * 2
  let side: Side | undefined
  if (
    rect &&
    rect.width &&
    rect.height &&
    rect.top < h &&
    rect.bottom > 0 &&
    rect.left < w &&
    rect.right > 0
  ) {
    const x = Math.max(2, rect.left - pad),
      y = Math.max(2, rect.top - pad)
    const right = Math.min(w - 2, rect.right + pad),
      bottom = Math.min(h - 2, rect.bottom + pad)
    const cx = (x + right) / 2,
      cy = (y + bottom) / 2
    Object.assign(spot.style, {
      left: x + 'px',
      top: y + 'px',
      width: right - x + 'px',
      height: bottom - y + 'px',
    })
    const room = {
      top: y - gap - margin,
      bottom: h - bottom - gap - margin,
      left: x - gap - margin,
      right: w - right - gap - margin,
    }
    const sides: Side[] = [preferred ?? 'bottom', 'bottom', 'top', 'right', 'left']
    side =
      sides.find((s) => room[s] >= (s === 'left' || s === 'right' ? cw : ch)) ??
      (room.bottom >= room.top ? 'bottom' : 'top')
    const vertical = side === 'top' || side === 'bottom'
    if (vertical) maxHeight = Math.min(maxHeight, Math.max(144, room[side]))
    const visibleHeight = Math.min(ch, maxHeight)
    left = clamp(
      side === 'left' ? x - gap - cw : side === 'right' ? right + gap : cx - cw / 2,
      margin,
      w - cw - margin,
    )
    top = clamp(
      side === 'top' ? y - gap - visibleHeight : side === 'bottom' ? bottom + gap : cy - visibleHeight / 2,
      margin,
      h - visibleHeight - margin,
    )
    const arrow = vertical ? clamp(cx - left, 20, cw - 20) : clamp(cy - top, 20, visibleHeight - 20)
    card.style.setProperty('--yuani-tour-tip', arrow + 'px')
  }
  spot.hidden = !side
  layer.dataset.side = side ?? 'center'
  card.style.left = left + 'px'
  card.style.top = Math.max(margin, top) + 'px'
  card.style.maxHeight = Math.max(0, maxHeight) + 'px'
}

export function Tour({
  steps,
  open,
  defaultOpen = false,
  onOpenChange,
  onStepChange,
  onFinish,
  className,
  style,
}: TourProps) {
  const id = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const [local, setLocal] = useState(defaultOpen)
  const [step, setStep] = useState(0)
  const [retained, retain] = useState(false)
  const index = Math.min(step, steps.length - 1)
  const item = steps[index]
  const visible = (open ?? local) && !!item
  const present = (visible || retained) && !!item
  const last = index === steps.length - 1

  function close() {
    if (open === undefined) setLocal(false)
    onOpenChange?.(false)
  }

  function go(to: number) {
    if (to < 0 || to >= steps.length || index === to) return
    setStep(to)
    onStepChange?.(to)
  }

  useLayoutEffect(() => {
    const el = panel.current!
    if (!visible) return
    // Keep the outgoing step intact until the closing fade finishes.
    setStep(0)
    openModal(el)
    retain(true)
    return () => {
      el.close()
    }
  }, [visible])

  const target = item?.target,
    placement = item?.placement
  useLayoutEffect(() => {
    if (!visible) return
    const el = panel.current!,
      mark = spot.current!,
      bubble = card.current!
    const body = bubble.firstElementChild!
    body.scrollTop = 0
    next.current?.focus({ preventScroll: true })
    let observed: HTMLElement | null = null
    const watch = new ResizeObserver(align)
    function align() {
      const node = target?.current ?? null
      if (node !== observed) {
        if (observed) watch.unobserve(observed)
        if (node) {
          reveal(node)
          watch.observe(node)
        }
        observed = node
      }
      placeTour(el, mark, bubble, node?.getBoundingClientRect(), placement)
    }
    watch.observe(el)
    watch.observe(body)
    align()
    // Sibling refs can attach after this component mounts.
    const frame = requestAnimationFrame(() => {
      align()
      el.dataset.ready = ''
    })
    document.addEventListener('scroll', align, true)
    window.addEventListener('resize', align)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      document.removeEventListener('scroll', align, true)
      window.removeEventListener('resize', align)
      if (!el.open) delete el.dataset.ready
    }
  }, [visible, index, target, placement])

  return (
    <dialog
      ref={panel}
      className={['yuani-tour', className].filter(Boolean).join(' ')}
      style={style}
      aria-modal="true"
      aria-labelledby={present ? id : undefined}
      aria-describedby={present && item.description != null ? id + '-desc' : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        close()
      }}
      onClose={(event) => {
        const el = event.currentTarget
        if (event.target !== el || el.open) return
        if (visible) close()
        void afterClose(el, () => retain(false))
      }}
      onKeyDown={(event) => {
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.nativeEvent.isComposing
        )
          return
        // The native modal makes the page inert. Keep Tab within the guide even at browser chrome boundaries.
        if (event.key === 'Tab') {
          const stops = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button, a[href], input, textarea, select, [tabindex]',
            ),
          ).filter((node) => node.tabIndex >= 0 && !node.matches(':disabled') && node.getClientRects().length)
          const first = stops[0],
            end = stops[stops.length - 1]
          if (event.target === (event.shiftKey ? first : end)) {
            event.preventDefault()
            ;(event.shiftKey ? end : first).focus()
          }
          return
        }
        if (!(event.target instanceof HTMLButtonElement)) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        go(index + (event.key === forward ? 1 : -1))
      }}
    >
      {present && (
        <>
          <div ref={spot} aria-hidden className="yuani-tour-spot" />
          <div ref={card} className="yuani-tour-card">
            <div className="yuani-tour-panel">
              <div className="yuani-tour-trail" aria-hidden>
                <div style={{ width: (100 * (index + 1)) / steps.length + '%' }} />
              </div>
              <div aria-live="polite" aria-atomic="true">
                <div className="yuani-tour-copy" key={index}>
                  <div className="yuani-tour-heading">
                    <strong id={id}>{item.title}</strong>
                    <span>
                      {index + 1} / {steps.length}
                    </span>
                  </div>
                  {item.description != null && (
                    <div className="yuani-tour-text" id={id + '-desc'}>
                      {item.description}
                    </div>
                  )}
                </div>
              </div>
              <div className="yuani-tour-actions">
                <Button variant="secondary" onClick={close}>
                  跳过
                </Button>
                {index > 0 && (
                  <Button variant="secondary" onClick={() => go(index - 1)}>
                    上一步
                  </Button>
                )}
                <Button
                  ref={next}
                  onClick={() => {
                    if (!last) return go(index + 1)
                    close()
                    onFinish?.()
                  }}
                >
                  {last ? '完成' : '下一步'}
                  {last ? <Check size={15} aria-hidden /> : <ArrowRight size={15} aria-hidden />}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
