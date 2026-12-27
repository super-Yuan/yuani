import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type Ref,
} from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from './Elements.tsx'
import { Slider } from './Slider.tsx'
import { Spinner } from './Spinner.tsx'

export type ImageCropperHandle = {
  reset: () => void
  toDataURL: () => string | undefined
}

export type ImageCropperProps = {
  src: string
  alt?: string
  aspect?: number
  outputWidth?: number
  disabled?: boolean
  onReadyChange?: (ready: boolean) => void
  ref?: Ref<ImageCropperHandle>
  className?: string
  style?: CSSProperties
}

type Point = { x: number; y: number }
type View = Point & { zoom: number }
const centered = { x: 0.5, y: 0.5, zoom: 100 }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// Keep the canvas and CSS preview in the same normalized source-image coordinates.
function cropWindow(view: View, fit: Point) {
  const width = (fit.x * 100) / view.zoom
  const height = (fit.y * 100) / view.zoom
  const x = clamp(view.x, width / 2, 1 - width / 2)
  const y = clamp(view.y, height / 2, 1 - height / 2)
  return { x, y, width, height, left: x - width / 2, top: y - height / 2 }
}

function gesture(points: Map<number, Point>, frame: DOMRect) {
  const [a, b = a] = points.values()
  return {
    x: ((a.x + b.x) / 2 - frame.left) / frame.width - 0.5,
    y: ((a.y + b.y) / 2 - frame.top) / frame.height - 0.5,
    distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
  }
}

export function ImageCropper(props: ImageCropperProps) {
  return <CropEditor key={props.src} {...props} />
}

function CropEditor({
  src,
  alt = '图片',
  aspect = 1,
  outputWidth = 640,
  onReadyChange,
  disabled,
  ref,
  className,
  style,
}: ImageCropperProps) {
  const id = useId()
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const [dragging, setDragging] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [sourceRatio, setSourceRatio] = useState<number>()
  const [exportFailed, setExportFailed] = useState(false)
  const [view, setView] = useState<View>(centered)
  const failed = !src || sourceRatio === 0
  const ready = !!sourceRatio && !failed
  const inactive = !!disabled || !ready
  const ratio = Number.isFinite(aspect) ? clamp(aspect, 0.5, 3) : 1
  const fit = {
    x: Math.min(1, ratio / (sourceRatio || ratio)),
    y: Math.min(1, (sourceRatio || ratio) / ratio),
  }
  const selection = cropWindow(view, fit)
  const zoom = Math.round(view.zoom)

  useEffect(() => {
    onReadyChange?.(ready)
  }, [onReadyChange, ready])
  useEffect(() => {
    if (inactive) {
      pointers.current.clear()
      setDragging(false)
    }
  }, [inactive])

  function reset() {
    setView(centered)
    setExportFailed(false)
  }

  useImperativeHandle(ref, () => ({
    reset,
    toDataURL() {
      const source = image.current
      if (!ready || !source) return
      const w = source.naturalWidth
      const h = source.naturalHeight
      try {
        const canvas = document.createElement('canvas')
        canvas.width = Number.isFinite(outputWidth) ? clamp(Math.round(outputWidth), 1, 2048) : 640
        canvas.height = Math.max(1, Math.round(canvas.width / ratio))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas unavailable')
        context.imageSmoothingQuality = 'high'
        context.drawImage(
          source,
          selection.left * w,
          selection.top * h,
          selection.width * w,
          selection.height * h,
          0,
          0,
          canvas.width,
          canvas.height,
        )
        const result = canvas.toDataURL('image/png')
        if (result === 'data:,') throw new Error('Empty canvas')
        setExportFailed(false)
        return result
      } catch {
        setExportFailed(true)
      }
    },
  }))

  function update(next: View) {
    const { x, y } = cropWindow(next, fit)
    setView({ x, y, zoom: next.zoom })
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const points = pointers.current
    if (inactive || !points.has(e.pointerId) || !frame.current) return
    const bounds = frame.current.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const before = gesture(points, bounds)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const after = gesture(points, bounds)
    // Anchor a pinch to the source pixel under the two fingers' midpoint.
    setView((previous) => {
      const from = cropWindow(previous, fit)
      const zoom = clamp((previous.zoom * after.distance) / before.distance, 100, 400)
      const { x, y } = cropWindow(
        {
          x: from.x + before.x * from.width - (after.x * fit.x * 100) / zoom,
          y: from.y + before.y * from.height - (after.y * fit.y * 100) / zoom,
          zoom,
        },
        fit,
      )
      return { x, y, zoom }
    })
  }

  function finish(e: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId)
    if (!pointers.current.size) setDragging(false)
  }

  return (
    <div className={['yuani-crop', className].filter(Boolean).join(' ')} style={style}>
      <div
        className="yuani-crop-stage"
        role="group"
        aria-label={alt + '裁剪区'}
        aria-describedby={id}
        aria-disabled={inactive}
        aria-busy={!failed && !ready}
        tabIndex={inactive ? -1 : 0}
        data-dragging={dragging}
        onPointerDown={(e) => {
          if (inactive || e.button !== 0 || pointers.current.size >= 2) return
          e.currentTarget.setPointerCapture(e.pointerId)
          e.currentTarget.focus({ preventScroll: true })
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          setDragging(true)
        }}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onKeyDown={(e) => {
          if (inactive || e.altKey || e.metaKey || e.ctrlKey) return
          const step = e.shiftKey ? 0.1 : 0.025
          const next = { x: selection.x, y: selection.y, zoom: view.zoom }
          switch (e.key) {
            case 'ArrowLeft':
              next.x += step * selection.width
              break
            case 'ArrowRight':
              next.x -= step * selection.width
              break
            case 'ArrowUp':
              next.y += step * selection.height
              break
            case 'ArrowDown':
              next.y -= step * selection.height
              break
            case '+':
            case '=':
              next.zoom = Math.min(400, zoom + 10)
              break
            case '-':
              next.zoom = Math.max(100, zoom - 10)
              break
            case 'Home':
              e.preventDefault()
              reset()
              return
            default:
              return
          }
          e.preventDefault()
          update(next)
        }}
      >
        <div ref={frame} className="yuani-crop-frame" style={{ aspectRatio: ratio, maxWidth: 224 * ratio }}>
          {src && (
            <img
              ref={image}
              key={attempt}
              alt={alt}
              draggable={false}
              crossOrigin="anonymous"
              src={src}
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                setSourceRatio(w && h ? w / h : 0)
              }}
              onError={() => setSourceRatio(0)}
              style={{
                visibility: ready ? 'visible' : 'hidden',
                width: 100 / fit.x + '%',
                height: 100 / fit.y + '%',
                transform:
                  'scale(' +
                  view.zoom / 100 +
                  ') translate(' +
                  -selection.left * 100 +
                  '%, ' +
                  -selection.top * 100 +
                  '%)',
              }}
            />
          )}
          {ready && <span aria-hidden className="yuani-crop-guide" />}
        </div>
        {!ready && (
          <div className="yuani-crop-loading">
            {failed ? (
              <>
                <span role="alert">{src ? '图片加载失败' : '请选择图片'}</span>
                {src && (
                  <Button
                    variant="secondary"
                    disabled={disabled}
                    onClick={() => {
                      setSourceRatio(undefined)
                      setAttempt(attempt + 1)
                    }}
                  >
                    重试
                  </Button>
                )}
              </>
            ) : (
              <Spinner tone="inherit" label="正在载入图片" />
            )}
          </div>
        )}
      </div>
      <div className="yuani-crop-tools">
        <Slider
          min={100}
          max={400}
          disabled={inactive}
          aria-label="缩放比例"
          aria-valuetext={zoom + '%'}
          value={zoom}
          onChange={(zoom) => update({ x: selection.x, y: selection.y, zoom })}
        />
        <span>{zoom}%</span>
        <Button disabled={inactive} variant="secondary" aria-label="重置裁剪" onClick={reset}>
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
      </div>
      <span id={id}>拖动或按方向键移动，双指或 + / − 缩放。</span>
      {exportFailed && <span role="alert">无法导出，请换用本地图片后重试。</span>}
    </div>
  )
}
