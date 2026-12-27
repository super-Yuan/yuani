import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ChevronsLeftRight, ChevronsUpDown, ImageOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'

export type ImageCompareProps = {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  orientation?: 'horizontal' | 'vertical'
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  aspectRatio?: number
  fit?: 'cover' | 'contain'
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

function percent(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 50
}

function CompareLayer({
  src,
  label,
  fit,
  zoom,
  clip,
}: {
  src: string
  label: string
  fit: 'cover' | 'contain'
  zoom: number
  clip?: string
}) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="yvk-layer" style={{ clipPath: clip }}>
      {failed || !src ? (
        <span className="yvk-empty" role="status">
          <ImageOff size={18} aria-hidden />
          {label}加载失败
        </span>
      ) : (
        <img
          alt={label}
          src={src}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailed(true)}
          style={{ objectFit: fit, transform: 'scale(' + zoom + ')' }}
        />
      )}
    </div>
  )
}

export function ImageCompare({
  before,
  after,
  beforeLabel = '调整前',
  afterLabel = '调整后',
  orientation = 'horizontal',
  value,
  defaultValue = 50,
  onChange,
  aspectRatio = 16 / 9,
  fit = 'cover',
  disabled = false,
  className,
  style,
  'aria-label': label = '图片对比',
}: ImageCompareProps) {
  const [local, update] = useState(defaultValue)
  const [zoom, setZoom] = useState(1)
  const pointer = useRef<number | null>(null)
  const [dragging, drag] = useState(false)
  const position = percent(value ?? local)
  const vertical = orientation === 'vertical'
  function change(next: number) {
    if (disabled) return
    const result = percent(next)
    if (value === undefined) update(result)
    onChange?.(result)
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    change(
      100 * (vertical ? (e.clientY - rect.top) / rect.height : (e.clientX - rect.left) / rect.width),
    )
  }
  function stop(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== pointer.current) return
    pointer.current = null
    drag(false)
  }
  const clip = vertical
    ? 'inset(0 0 ' + (100 - position) + '% 0)'
    : 'inset(0 ' + (100 - position) + '% 0 0)'
  return (
    <div
      className={['yuani-viewer', 'yuani-image-compare', className].filter(Boolean).join(' ')}
      style={style}
      role="region"
      aria-label={label}
    >
      <div
        className="yvk-stage"
        data-dragging={dragging || undefined}
        style={{ aspectRatio: Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 16 / 9 }}
        role="slider"
        aria-label={beforeLabel + '显示比例'}
        aria-valuetext={
          beforeLabel + ' ' + position + '%，' + afterLabel + ' ' + (100 - position) + '%'
        }
        aria-valuenow={position}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-orientation={orientation}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1
          let next = position
          switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
              next += step
              break
            case 'ArrowLeft':
            case 'ArrowDown':
              next -= step
              break
            case 'Home':
              next = 0
              break
            case 'End':
              next = 100
              break
            case 'PageUp':
              next += 10
              break
            case 'PageDown':
              next -= 10
              break
            default:
              return
          }
          e.preventDefault()
          change(next)
        }}
        onPointerDown={(e) => {
          if (disabled || e.button !== 0 || pointer.current != null) return
          e.currentTarget.focus({ preventScroll: true })
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer.current = e.pointerId
          drag(true)
          move(e)
        }}
        onPointerMove={(e) => {
          if (e.pointerId === pointer.current) move(e)
        }}
        onLostPointerCapture={stop}
        onPointerCancel={stop}
        onPointerUp={stop}
      >
        <CompareLayer key={'after-' + after} src={after} label={afterLabel} fit={fit} zoom={zoom} />
        <CompareLayer
          key={'before-' + before}
          src={before}
          label={beforeLabel}
          fit={fit}
          zoom={zoom}
          clip={clip}
        />
        <span className="yvk-corner" data-edge="before" aria-hidden>
          {beforeLabel}
        </span>
        <span className="yvk-corner" data-edge="after" aria-hidden>
          {afterLabel}
        </span>
        <span
          className="yvk-divider"
          style={vertical ? { top: position + '%' } : { left: position + '%' }}
          aria-hidden
        >
          <span>{vertical ? <ChevronsUpDown size={19} /> : <ChevronsLeftRight size={19} />}</span>
        </span>
      </div>
      <div className="yvk-tools yvk-foot">
        <span className="yvk-ratio">
          {position}% <span> / </span> {100 - position}%
        </span>
        <button
          type="button"
          aria-label="缩小图片"
          title="缩小"
          disabled={disabled || zoom <= 1}
          onClick={() => setZoom(zoom - 0.25)}
        >
          <ZoomOut size={16} aria-hidden />
        </button>
        <span role="status">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          aria-label="放大图片"
          title="放大"
          disabled={disabled || zoom >= 3}
          onClick={() => setZoom(zoom + 0.25)}
        >
          <ZoomIn size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="重置对比"
          title="重置对比"
          disabled={disabled}
          onClick={() => {
            change(defaultValue)
            setZoom(1)
          }}
        >
          <RotateCcw size={15} aria-hidden />
        </button>
      </div>
    </div>
  )
}
