import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { MoveDiagonal2 } from 'lucide-react'

export type ResizeSize = { width: number; height: number }
type Axis = 'x' | 'y' | 'both'
export type ResizableProps = Omit<ComponentPropsWithRef<'div'>, 'onChange'> & {
  size?: ResizeSize
  defaultSize?: ResizeSize
  onChange?: (size: ResizeSize) => void
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number
  axis?: Axis
  step?: number
  /** Width divided by height, e.g. 16 / 9. Both dimensions follow the dragged edge. */
  aspectRatio?: number
  showSize?: boolean
  disabled?: boolean
  animated?: boolean
}

type Gesture = {
  id: number
  start: ResizeSize
  x: number
  y: number
  rtl: boolean
  axis: Axis
}
const positive = (value: number | undefined, fallback: number) =>
  value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback
const bound = (value: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(value)))
const initial = { width: 280, height: 180 }

export function Resizable({
  children,
  size,
  defaultSize = initial,
  onChange,
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
  axis = 'both',
  step = 1,
  aspectRatio,
  showSize = true,
  disabled,
  animated = true,
  className,
  'aria-label': label,
  ...props
}: ResizableProps) {
  const id = useId()
  const base = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const [available, setAvailable] = useState(Infinity)
  const [local, resize] = useState(defaultSize)
  const [active, drag] = useState<Axis>()
  const gap = Math.max(1, Math.round(positive(step, 1)))
  const ratio = positive(aspectRatio, 0)
  const widthLimit = Math.min(available, Math.max(1, Math.floor(positive(maxWidth, Infinity))))
  const heightLimit = Math.max(1, Math.floor(positive(maxHeight, 640)))
  // When constraints conflict, fit the parent first and retain a locked ratio.
  const maxW = ratio ? Math.max(1, Math.min(widthLimit, Math.floor(heightLimit * ratio))) : widthLimit
  const minW = Math.min(maxW, Math.ceil(Math.max(positive(minWidth, 100), positive(minHeight, 80) * ratio)))
  const maxH = ratio ? Math.max(1, Math.round(maxW / ratio)) : heightLimit
  const minH = ratio
    ? Math.max(1, Math.round(minW / ratio))
    : Math.min(maxH, Math.ceil(positive(minHeight, 80)))

  function resolve(next: ResizeSize, vertical = false) {
    const x = positive(next.width, initial.width)
    const y = positive(next.height, initial.height)
    const width = bound(vertical && ratio ? y * ratio : x, minW, maxW)
    return { width, height: bound(ratio ? width / ratio : y, minH, maxH) }
  }
  const current = resolve(size ?? local)
  useLayoutEffect(() => {
    const node = base.current!
    const measure = () => {
      if (node.clientWidth) setAvailable(node.clientWidth)
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
    observer?.observe(node)
    return () => observer?.disconnect()
  }, [])
  useLayoutEffect(() => {
    gesture.current = null
    drag(undefined)
  }, [disabled, axis, ratio])

  function commit(next: ResizeSize) {
    if (disabled || (current.width === next.width && current.height === next.height)) return
    if (size === undefined) resize(next)
    onChange?.(next)
  }
  function reset() {
    const original = resolve(defaultSize)
    if (!ratio && axis === 'x') original.height = current.height
    if (!ratio && axis === 'y') original.width = current.width
    commit(original)
  }
  function begin(e: PointerEvent<HTMLDivElement>, edge: Axis) {
    if (disabled || gesture.current || e.button !== 0 || !e.isPrimary) return
    // Keep the adjacent keyboard handle focused on a corner drag so Esc can undo it.
    e.preventDefault()
    const target = e.currentTarget
    const focus =
      edge === 'both'
        ? base.current?.querySelector<HTMLElement>(
            '.yuani-resize-handle[role="slider"]:not([aria-disabled="true"])',
          )
        : target
    focus?.focus({ preventScroll: true })
    target.setPointerCapture(e.pointerId)
    gesture.current = {
      id: e.pointerId,
      start: current,
      x: e.clientX,
      y: e.clientY,
      axis: edge,
      rtl: getComputedStyle(target).direction === 'rtl',
    }
    drag(edge)
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const p = gesture.current
    if (p?.id !== e.pointerId) return
    const dx = p.axis === 'y' ? 0 : (e.clientX - p.x) * (p.rtl ? -1 : 1)
    const dy = p.axis === 'x' ? 0 : e.clientY - p.y
    // Project the corner onto the fixed diagonal; switching the dominant axis
    // halfway through the gesture would make the frame jump.
    const delta = ratio && p.axis === 'both' ? (dx * ratio + dy) / (ratio + 1 / ratio) : dx
    const width = bound(p.start.width + Math.round(delta / gap) * gap, minW, maxW)
    const height = bound(p.start.height + Math.round(dy / gap) * gap, minH, maxH)
    commit(resolve({ width, height }, p.axis === 'y'))
  }
  function end(cancel: boolean) {
    const p = gesture.current
    gesture.current = null
    drag(undefined)
    if (p && cancel) commit(p.start)
  }
  function abort(e: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id === e.pointerId) end(true)
  }
  function adjust(e: KeyboardEvent<HTMLDivElement>, edge: Axis) {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey) return
    const key = e.key
    if (gesture.current) {
      if (key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        end(true)
      }
      return
    }
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    const vertical = edge === 'y' || (edge === 'both' && (key === 'ArrowUp' || key === 'ArrowDown'))
    const property = vertical ? 'height' : 'width'
    const low = vertical ? minH : minW
    const high = vertical ? maxH : maxW
    const minus = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
    const plus = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    const jump = (e.shiftKey ? 10 : 1) * gap
    if (key === 'Enter') {
      e.preventDefault()
      reset()
      return
    }
    const next =
      key === 'Home'
        ? low
        : key === 'End'
          ? high
          : key === minus
            ? current[property] - jump
            : key === plus
              ? current[property] + jump
              : undefined
    if (next === undefined) return
    e.preventDefault()
    e.stopPropagation()
    commit(resolve({ ...current, [property]: bound(next, low, high) }, vertical))
  }
  const text = current.width + ' × ' + current.height + ' px'
  function handle(edge: Axis) {
    const vertical = edge === 'y'
    const corner = edge === 'both'
    const low = vertical ? minH : minW
    const high = vertical ? maxH : maxW
    const locked = disabled || (!corner && low === high)
    return (
      <div
        className="yuani-resize-handle"
        data-axis={edge}
        data-active={active === edge || undefined}
        role={corner ? undefined : 'slider'}
        aria-hidden={corner || undefined}
        aria-label={corner ? undefined : (label ?? '调整容器') + (vertical ? '高度' : '宽度')}
        aria-describedby={corner ? undefined : id}
        aria-disabled={locked || undefined}
        aria-orientation={corner ? undefined : vertical ? 'vertical' : 'horizontal'}
        aria-valuemin={corner ? undefined : low}
        aria-valuemax={corner || !Number.isFinite(high) ? undefined : high}
        aria-valuenow={corner ? undefined : vertical ? current.height : current.width}
        aria-valuetext={corner ? undefined : text}
        tabIndex={corner ? undefined : locked ? -1 : 0}
        onPointerDown={(e) => {
          if (!locked) begin(e, edge)
        }}
        onPointerMove={move}
        onPointerUp={(e) => {
          if (gesture.current?.id === e.pointerId) {
            move(e)
            end(false)
          }
        }}
        onPointerCancel={abort}
        onLostPointerCapture={abort}
        onKeyDown={(e) => adjust(e, edge)}
        onDoubleClick={reset}
      >
        <span>{corner && <MoveDiagonal2 size={16} aria-hidden />}</span>
      </div>
    )
  }

  return (
    <div
      {...props}
      className={['yuani-resizable', className].filter(Boolean).join(' ')}
      role={props.role ?? 'group'}
      aria-label={label}
      data-animated={animated || undefined}
      data-dragging={active}
      data-disabled={disabled || undefined}
    >
      <span id={id} hidden>
        用方向键移动边缘，按住 Shift 加速，Home 和 End 调到最小或最大，回车或双击恢复初始尺寸，Esc 取消拖动。
      </span>
      <div className="yuani-resize-base" ref={base}>
        <div className="yuani-resize-frame" style={current}>
          <div className="yuani-resize-content">{children}</div>
          {axis !== 'y' && handle('x')}
          {axis !== 'x' && handle('y')}
          {axis === 'both' && handle('both')}
        </div>
        {showSize && (
          <div className="yuani-resize-size" style={{ width: current.width }}>
            <span>{text}</span>
          </div>
        )}
      </div>
    </div>
  )
}
