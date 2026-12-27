import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type Ref,
} from 'react'
import { Undo2, Redo2, Trash2, PenLine } from 'lucide-react'
import { Button } from './Elements.tsx'

type Point = readonly [number, number]
export type SignatureStroke = { color: string; width: number; points: readonly Point[] }
export type SignaturePadHandle = {
  clear: () => void
  undo: () => void
  redo: () => void
  isEmpty: () => boolean
  toDataURL: () => string | undefined
}
export type SignaturePadProps = {
  ref?: Ref<SignaturePadHandle>
  color?: string
  strokeWidth?: number
  height?: number
  background?: string
  defaultValue?: readonly SignatureStroke[]
  onChange?: (value: SignatureStroke[]) => void
  disabled?: boolean
  placeholder?: string
  tools?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

const clamp = (n: number) => Math.max(0, Math.min(1, n))

function paint(ctx: CanvasRenderingContext2D, { color, width, points }: SignatureStroke) {
  if (!points.length) return
  const w = ctx.canvas.clientWidth,
    h = ctx.canvas.clientHeight
  const [x, y] = points[0]
  ctx.strokeStyle = ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  if (points.length === 1) {
    ctx.arc(x * w, y * h, width / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  ctx.moveTo(x * w, y * h)
  for (let i = 1; i < points.length - 1; i++) {
    const [u, v] = points[i],
      [a, b] = points[i + 1]
    ctx.quadraticCurveTo(u * w, v * h, ((u + a) * w) / 2, ((v + b) * h) / 2)
  }
  const [ex, ey] = points[points.length - 1]
  ctx.lineTo(ex * w, ey * h)
  ctx.stroke()
}

// Keep completed strokes on the lower canvas so that a long sketch only costs
// one path per frame. A normalized point survives layout changes and zoom.
export function SignaturePad({
  ref,
  color = '#192235',
  strokeWidth = 3,
  height = 168,
  background = 'transparent',
  defaultValue = [],
  onChange,
  disabled = false,
  placeholder = '在此签名',
  tools = true,
  className,
  style,
  'aria-label': label = '签名板',
}: SignaturePadProps) {
  const saved = useRef<HTMLCanvasElement>(null)
  const live = useRef<HTMLCanvasElement>(null)
  const strokes = useRef([...defaultValue])
  const undone = useRef<SignatureStroke[]>([])
  const pen = useRef<{ id: number; points: Point[]; color: string; width: number } | null>(null)
  const frame = useRef(0)
  const [counts, setCounts] = useState([defaultValue.length, 0])
  const [drawing, mark] = useState(false)
  const [cursor, move] = useState<Point>([0.5, 0.5])
  const help = useId()
  function redraw() {
    const canvas = saved.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    ctx.fillStyle = 'transparent'
    ctx.fillStyle = background
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    strokes.current.forEach((s) => paint(ctx, s))
  }
  function changed() {
    redraw()
    setCounts([strokes.current.length, undone.current.length])
    onChange?.([...strokes.current])
  }
  function cancel() {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    const canvas = live.current!
    canvas.getContext('2d')?.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    pen.current = null
    mark(false)
  }
  function undo() {
    if (disabled || pen.current) return
    const stroke = strokes.current.pop()
    if (stroke) {
      undone.current.push(stroke)
      changed()
    }
  }
  function redo() {
    if (disabled || pen.current) return
    const stroke = undone.current.pop()
    if (stroke) {
      strokes.current.push(stroke)
      changed()
    }
  }
  function clear() {
    if (disabled || pen.current || !strokes.current.length) return
    strokes.current = []
    undone.current = []
    changed()
  }
  useImperativeHandle(ref, () => ({
    undo,
    redo,
    clear,
    isEmpty: () => !strokes.current.length,
    toDataURL: () => (strokes.current.length ? saved.current?.toDataURL('image/png') : undefined),
  }))
  function preview() {
    frame.current = 0
    if (!pen.current) return
    const canvas = live.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    paint(ctx, pen.current)
  }
  useLayoutEffect(() => {
    const canvas = live.current!
    function resize() {
      if (!canvas.clientWidth) return
      const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 1))
      for (const layer of [saved.current!, canvas]) {
        layer.width = Math.round(canvas.clientWidth * scale)
        layer.height = Math.round(canvas.clientHeight * scale)
        layer.getContext('2d')?.scale(scale, scale)
      }
      redraw()
      preview()
    }
    resize()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined
    observer?.observe(canvas)
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [background, height])
  useLayoutEffect(() => {
    if (disabled) {
      if (pen.current) cancel()
      return
    }
    // A fast stroke can be interpreted as a fling, suppressing the next tap
    // even on a different control. Only consume touches on the ink layer.
    const canvas = live.current!
    function drawTouch(event: TouchEvent) {
      if (event.cancelable) event.preventDefault()
    }
    canvas.addEventListener('touchstart', drawTouch, { passive: false })
    return () => canvas.removeEventListener('touchstart', drawTouch)
  }, [disabled])
  function start(id: number, point: Point) {
    if (disabled || pen.current) return
    pen.current = {
      id,
      color,
      width: Number.isFinite(strokeWidth) ? Math.max(0.5, Math.min(strokeWidth, 48)) : 3,
      points: [point],
    }
    mark(true)
    preview()
  }
  function extend(id: number, point: Point) {
    const draft = pen.current
    if (!draft || id !== draft.id) return
    const last = draft.points[draft.points.length - 1]
    if (point[0] === last[0] && point[1] === last[1]) return
    draft.points.push(point)
    if (!frame.current) frame.current = requestAnimationFrame(preview)
  }
  function finish(id: number) {
    const draft = pen.current
    if (!draft || draft.id !== id) return
    cancel()
    strokes.current.push({ color: draft.color, width: draft.width, points: draft.points })
    undone.current = []
    changed()
  }
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const box = e.currentTarget.getBoundingClientRect()
    return [clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height)]
  }
  return (
    <div
      className={['yuani-signature', className].filter(Boolean).join(' ')}
      style={style}
      data-disabled={disabled || undefined}
    >
      <div
        className="yuani-signature-sheet"
        data-drawing={drawing || undefined}
        style={{ height: Math.max(64, Number.isFinite(height) ? height : 168) }}
      >
        <canvas ref={saved} aria-hidden="true" />
        <canvas
          ref={live}
          className="yuani-signature-ink"
          role="application"
          aria-label={label}
          aria-describedby={help}
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          onPointerDown={(e) => {
            if (disabled || pen.current || e.button !== 0 || !e.isPrimary) return
            e.currentTarget.setPointerCapture(e.pointerId)
            start(e.pointerId, point(e))
          }}
          onPointerMove={(e) => {
            if (pen.current?.id === e.pointerId) extend(e.pointerId, point(e))
          }}
          onPointerUp={(e) => {
            if (pen.current?.id === e.pointerId) {
              extend(e.pointerId, point(e))
              finish(e.pointerId)
            }
          }}
          onPointerCancel={(e) => {
            if (pen.current?.id === e.pointerId) cancel()
          }}
          onLostPointerCapture={(e) => {
            if (pen.current?.id === e.pointerId) cancel()
          }}
          onBlur={() => {
            if (pen.current?.id === -1) finish(-1)
          }}
          onKeyDown={(e) => {
            if (disabled) return
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
              e.preventDefault()
              if (e.shiftKey) redo()
              else undo()
              return
            }
            if (e.key === 'Escape' && pen.current) {
              e.preventDefault()
              e.stopPropagation()
              cancel()
              return
            }
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              if (!e.repeat) {
                if (pen.current) finish(-1)
                else start(-1, cursor)
              }
              return
            }
            const direction: Record<string, Point> = {
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
            }
            const delta = direction[e.key]
            if (!delta) return
            e.preventDefault()
            const step = e.shiftKey ? 16 : 4
            const next: Point = [
              clamp(cursor[0] + (delta[0] * step) / e.currentTarget.clientWidth),
              clamp(cursor[1] + (delta[1] * step) / e.currentTarget.clientHeight),
            ]
            move(next)
            extend(-1, next)
          }}
        />
        <span
          className="yuani-signature-cursor"
          aria-hidden
          style={{ left: cursor[0] * 100 + '%', top: cursor[1] * 100 + '%', background: color }}
        />
        {!drawing && !counts[0] && placeholder && (
          <span className="yuani-signature-hint" aria-hidden>
            <PenLine size={18} />
            {placeholder}
          </span>
        )}
        <span hidden id={help}>
          方向键移动，按住 Shift 加速。空格或回车落笔、抬笔，Esc 取消当前笔画。Ctrl 或 Command 加 Z 撤销。
        </span>
      </div>
      {tools && (
        <div className="yuani-signature-actions">
          <Button variant="secondary" disabled={disabled || drawing || !counts[0]} onClick={undo}>
            <Undo2 size={15} aria-hidden />
            撤销
          </Button>
          <Button variant="secondary" disabled={disabled || drawing || !counts[1]} onClick={redo}>
            <Redo2 size={15} aria-hidden />
            重做
          </Button>
          <Button variant="secondary" disabled={disabled || drawing || !counts[0]} onClick={clear}>
            <Trash2 size={15} aria-hidden />
            清空
          </Button>
        </div>
      )}
    </div>
  )
}
