import { reducedMotion, motionQuery } from './motion.ts'
import { useYuaniLocale } from './localeContext.ts'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type Key,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Pause, Play } from 'lucide-react'

export type CarouselItem = { key?: Key; label: string; content: ReactNode; indicator?: ReactNode }

export type CarouselProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange' | 'role'> & {
  items: readonly CarouselItem[]
  current?: number
  defaultCurrent?: number
  onChange?: (index: number) => void
  loop?: boolean
  showDots?: boolean
  direction?: 'horizontal' | 'vertical'
  indicator?: 'auto' | 'dots' | 'fraction' | 'none'
  renderIndicator?: (item: CarouselItem, index: number, active: boolean) => ReactNode
  showArrows?: boolean
  swipeable?: boolean
  duration?: number
  autoPlay?: boolean
  interval?: number
}

export function Carousel({
  items,
  current,
  defaultCurrent = 0,
  onChange,
  loop = true,
  showDots = true,
  direction: axis = 'horizontal',
  indicator = 'auto',
  renderIndicator,
  showArrows = true,
  swipeable = true,
  duration = 400,
  autoPlay = false,
  interval = 5000,
  className,
  'aria-label': label,
  ...props
}: CarouselProps) {
  const { t } = useYuaniLocale()
  const count = items.length
  const vertical = axis === 'vertical'
  const custom = indicator === 'auto' && (!!renderIndicator || items.some(item => item.indicator != null))
  const buttons = custom || indicator === 'dots' || (indicator === 'auto' && showDots && count <= 5)
  const speed = Number.isFinite(duration) ? Math.max(0, Math.min(3000, duration)) : 400
  const announce = (i: number) => t('{label}，第 {index} 张，共 {total} 张', { label: items[i].label, index: i + 1, total: count })
  const [local, setLocal] = useState(defaultCurrent)
  const raw = current ?? local
  const index = Number.isFinite(raw) ? Math.max(0, Math.min(count - 1, Math.trunc(raw))) : 0
  const multi = count > 1
  const viewport = useRef<HTMLDivElement>(null)
  const [play, setPlay] = useState(false)
  const [hover, setHover] = useState(false)
  const [visible, setVisible] = useState(false)
  const [shift, setShift] = useState(0)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const last = useRef({ index, shift: 0, neighbor: -1 })
  const direction = useRef(0)
  const ended = !loop && index === count - 1
  const rotating = multi && autoPlay && play && !ended
  const running = rotating && visible && !hover && !shift
  const delay = Number.isFinite(interval) ? Math.max(1500, interval) : 5000

  function relative(step: number) {
    const target = index + step
    return loop ? (target + count) % count : Math.max(0, Math.min(count - 1, target))
  }
  function change(target: number, step = target - index) {
    if (target === index || !items[target]) return
    direction.current = Math.sign(step)
    if (current === undefined) setLocal(target)
    onChange?.(target)
  }

  // Autoplay is opt-in, never starts with reduced motion and sleeps in hidden tabs or offscreen.
  useEffect(() => {
    if (!autoPlay || !multi) return
    const motion = window.matchMedia?.(motionQuery)
    const preference = () => setPlay(!reducedMotion(viewport.current))
    const settings = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(preference)
    for (let host = viewport.current?.parentElement; host; host = host.parentElement) {
      if (host.classList.contains('yuani-config'))
        settings?.observe(host, { attributes: true, attributeFilter: ['data-yuani-motion'] })
    }
    preference()
    motion?.addEventListener('change', preference)
    let shown = true
    const sync = () => setVisible(shown && !document.hidden)
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => {
            shown = entry.isIntersecting
            sync()
          })
        : null
    observer?.observe(viewport.current!)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      settings?.disconnect()
      motion?.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', sync)
      observer?.disconnect()
    }
  }, [autoPlay, multi])

  // Parent renders should not restart the clock or leave a stale onChange callback in the timer.
  const advance = useRef(() => {})
  useLayoutEffect(() => {
    advance.current = () => change(relative(1), 1)
  })
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => advance.current(), delay)
    return () => window.clearTimeout(timer)
  }, [running, delay, index, count])

  const neighbor = shift ? relative(-Math.sign(shift)) : -1

  useLayoutEffect(() => {
    drag.current = null
    setShift(0)
  }, [axis, swipeable, count])

  // Keep each slide mounted exactly once. Animate just the visible pair, including across the loop seam.
  useLayoutEffect(() => {
    const from = last.current
    last.current = { index, shift, neighbor }
    if (shift || (from.index === index && !from.shift)) return
    const track = viewport.current
    if (!track) return
    const slides = track.children
    const changed = from.index !== index
    const other = changed ? index : from.neighbor
    const origin = slides[from.index] as HTMLElement | undefined
    const next = slides[other] as HTMLElement | undefined
    const sign = changed ? direction.current || Math.sign(index - from.index) : -Math.sign(from.shift)
    direction.current = 0
    if (!origin || !next || origin === next || !speed || reducedMotion(track)) return
    const side = !vertical && getComputedStyle(track).direction === 'rtl' ? -100 : 100
    const position = (offset: number) => vertical ? '0 ' + offset * 100 + '%' : offset * side + '% 0'
    const animate = (node: HTMLElement, a: number, b: number) =>
      node.animate?.(
        [
          { translate: position(a), visibility: 'visible' },
          { translate: position(b), visibility: 'visible' },
        ],
        { duration: changed ? speed : speed * .6, easing: 'cubic-bezier(.2,.8,.2,1)' },
      )
    const exit = animate(origin, from.shift, changed ? -sign : 0)
    const enter = animate(next, sign + from.shift, changed ? 0 : sign)
    return () => {
      exit?.cancel()
      enter?.cancel()
    }
  }, [index, shift, neighbor, vertical, speed])

  function start(e: PointerEvent<HTMLDivElement>) {
    if (
      !multi ||
      !swipeable ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as Element).closest('a,button,input,textarea,select,[contenteditable],[role="slider"]')
    )
      return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function displacement(e: PointerEvent<HTMLDivElement>) {
    const point = drag.current
    if (!point || point.id !== e.pointerId) return 0
    const dx = e.clientX - point.x
    const dy = e.clientY - point.y
    const distance = vertical ? dy : dx
    if (!shift && (Math.abs(distance) < 5 || Math.abs(distance) < Math.abs(vertical ? dx : dy))) return 0
    const rtl = !vertical && getComputedStyle(e.currentTarget).direction === 'rtl'
    const offset = (distance * (rtl ? -1 : 1)) / Math.max(1, vertical ? e.currentTarget.clientHeight : e.currentTarget.clientWidth)
    return relative(-Math.sign(offset)) === index ? 0 : Math.min(1, Math.max(-1, offset))
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === e.pointerId) setShift(displacement(e))
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return
    // A quick swipe can finish before React renders the last pointermove.
    const offset = e.type === 'pointerup' ? displacement(e) : 0
    drag.current = null
    setShift(0)
    if (Math.abs(offset) < 0.16) return
    setPlay(false)
    const step = -Math.sign(offset)
    change(relative(step), step)
  }
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (
      !multi ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      viewport.current?.contains(e.target as Node)
    )
      return
    let step: number
    switch (e.key) {
      case 'Home':
        step = -index
        break
      case 'End':
        step = count - 1 - index
        break
      case 'ArrowLeft':
      case 'ArrowRight':
        if (vertical) return
        step = (e.key === 'ArrowRight') !== (getComputedStyle(e.currentTarget).direction === 'rtl') ? 1 : -1
        break
      case 'ArrowUp':
      case 'ArrowDown':
        if (!vertical) return
        step = e.key === 'ArrowDown' ? 1 : -1
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    setPlay(false)
    const target = relative(step)
    if ((e.target as HTMLElement).hasAttribute('data-dot')) {
      e.currentTarget
        .querySelectorAll<HTMLButtonElement>(':scope > .yuani-carousel-controls [data-dot]')
        [target]?.focus({ preventScroll: true })
    }
    change(target, step)
  }
  if (!count) return null
  return (
    <div
      {...props}
      role="region"
      data-direction={axis}
      aria-roledescription={t('轮播图')}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : t('轮播图'))}
      className={['yuani-carousel', className].filter(Boolean).join(' ')}
      tabIndex={props.tabIndex ?? (multi ? 0 : undefined)}
      onKeyDown={(e) => {
        props.onKeyDown?.(e)
        navigate(e)
      }}
      onMouseEnter={(e) => {
        props.onMouseEnter?.(e)
        setHover(true)
      }}
      onMouseLeave={(e) => {
        props.onMouseLeave?.(e)
        setHover(false)
      }}
      onFocus={(e) => {
        props.onFocus?.(e)
        if (
          !e.target.hasAttribute('data-play') &&
          (e.target.matches(':focus-visible') || viewport.current?.contains(e.target))
        )
          setPlay(false)
      }}
    >
      <div
        className="yuani-carousel-viewport"
        ref={viewport}
        data-multi={(multi && swipeable) || undefined}
        data-dragging={!!shift || undefined}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onDragStart={(e) => {
          if (drag.current) e.preventDefault()
        }}
      >
        {items.map((item, i) => {
          const visible = i === index
          const dragOffset =
            shift && (visible || i === neighbor) ? shift + (visible ? 0 : -Math.sign(shift)) : 0
          return (
            <div
              key={item.key ?? i}
              role="group"
              aria-roledescription={t('幻灯片')}
              className="yuani-carousel-slide"
              aria-label={announce(i)}
              aria-hidden={!visible}
              inert={!visible}
              style={
                shift && (visible || i === neighbor)
                  ? {
                      visibility: 'visible',
                      translate: vertical ? '0 ' + dragOffset * 100 + '%' : 'calc(' + dragOffset * 100 + '% * var(--yuani-carousel-direction)) 0',
                    }
                  : undefined
              }
            >
              {item.content}
            </div>
          )
        })}
      </div>
      {multi && (
        <div className="yuani-carousel-controls" data-hidden={!autoPlay && !showArrows && indicator === 'none' || undefined}>
          {autoPlay && (
            <button
              type="button"
              data-play=""
              aria-label={t(rotating ? '暂停轮播' : '播放轮播')}
              onClick={() => {
                setPlay(!rotating)
                setHover(false)
                if (ended) change(0, 1)
              }}
            >
              {rotating ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            </button>
          )}
          {showArrows && <button
            type="button"
            aria-label={t('上一张')}
            disabled={!loop && index === 0}
            onClick={() => {
              setPlay(false)
              change(relative(-1), -1)
            }}
          >
            {vertical ? <ChevronUp size={18} aria-hidden /> : <ChevronLeft size={18} aria-hidden />}
          </button>}
          <div className="yuani-carousel-position" data-custom={custom || undefined}>
            {buttons ? (
              items.map((item, i) => (
                <button
                  type="button"
                  key={item.key ?? i}
                  aria-label={custom ? announce(i) : t('第 {index} 张', { index: i + 1 })}
                  aria-current={i === index ? 'true' : undefined}
                  data-dot=""
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => {
                    setPlay(false)
                    change(i)
                  }}
                >
                  {custom && (renderIndicator?.(item, i, i === index) ?? item.indicator ?? item.label)}
                </button>
              ))
            ) : indicator !== 'none' && (
              <span aria-hidden>
                {index + 1} / {count}
              </span>
            )}
          </div>
          {showArrows && <button
            type="button"
            aria-label={t('下一张')}
            disabled={ended}
            onClick={() => {
              setPlay(false)
              change(relative(1), 1)
            }}
          >
            {vertical ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
          </button>}
          <span className="yuani-carousel-status" aria-live={running ? 'off' : 'polite'} aria-atomic="true">
            {announce(index)}
          </span>
        </div>
      )}
    </div>
  )
}
