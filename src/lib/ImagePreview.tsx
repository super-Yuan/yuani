import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ImageOff, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import { Dialog } from './Overlay.tsx'

export type PreviewImage = { src: string; alt: string; previewSrc?: string }
export type ImagePreviewProps = {
  items: readonly PreviewImage[]
  open: boolean
  onOpenChange: (open: boolean) => void
  current?: number
  defaultCurrent?: number
  onChange?: (index: number) => void
  loop?: boolean
  loading?: 'lazy' | 'eager'
  fallback?: ReactNode
  onLoadError?: (image: PreviewImage, index: number) => void
  onRetry?: (image: PreviewImage, index: number) => void
  'aria-label'?: string
}

const fit = { scale: 1, turn: 0, x: 0, y: 0 }
const bound = (value: number, limit: number) => Math.max(-limit, Math.min(value, limit))

export function ImagePreview({
  items,
  open,
  onOpenChange,
  current,
  defaultCurrent = 0,
  onChange,
  loop = true,
  loading = 'lazy',
  fallback,
  onLoadError,
  onRetry,
  'aria-label': label = '图片预览',
}: ImagePreviewProps) {
  const [local, select] = useState(defaultCurrent)
  const count = items.length
  const raw = current ?? local
  const index = Number.isFinite(raw) ? Math.max(0, Math.min(count - 1, Math.trunc(raw))) : 0
  const image = items[index]
  const [view, setView] = useState(fit)
  const [ready, setReady] = useState(false)
  const [revision, retry] = useState(0)
  const [failed, setFailed] = useState(false)
  const [moving, setMoving] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const start = useRef<{ id: number; left: number; top: number; x: number; y: number } | null>(null)
  const shown = open && !!image
  const odd = view.turn % 2 === 1

  function pan(x: number, y: number, scale: number) {
    const el = stage.current,
      img = photo.current
    if (!el || !img?.naturalWidth || !img.naturalHeight || scale <= 1) return { x: 0, y: 0 }
    // Measure visible pixels, excluding the bars left by object-fit.
    const width = odd ? img.naturalHeight : img.naturalWidth
    const height = odd ? img.naturalWidth : img.naturalHeight
    const ratio = Math.min(el.clientWidth / width, el.clientHeight / height) * scale
    return {
      x: bound(x, Math.max(0, (width * ratio - el.clientWidth) / 2)),
      y: bound(y, Math.max(0, (height * ratio - el.clientHeight) / 2)),
    }
  }
  function zoom(next: number) {
    if (failed) return
    const scale = Math.min(4, Math.max(1, next))
    const delta = scale / view.scale
    setView({ ...view, scale, ...pan(view.x * delta, view.y * delta, scale) })
  }
  function rotate() {
    if (!failed) setView({ ...view, turn: view.turn + 1, x: 0, y: 0 })
  }
  function reset() {
    // Return by the shortest arc even after several full turns.
    setView({ ...fit, turn: Math.round(view.turn / 4) * 4 })
  }
  function go(target: number) {
    if (count < 2) return
    const next = loop ? (target + count) % count : Math.max(0, Math.min(count - 1, target))
    if (next === index) return
    if (current === undefined) select(next)
    onChange?.(next)
  }

  useLayoutEffect(() => {
    if (!shown) return
    setView(fit)
    setFailed(!image.src)
    setReady(false)
    setMoving(false)
    start.current = null
  }, [shown, index, image?.src])
  useLayoutEffect(() => {
    const node = stage.current
    if (!shown || !node) return
    const observer = new ResizeObserver(() => {
      setView((current) => (current.x || current.y ? { ...current, x: 0, y: 0 } : current))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [shown])

  function navigate(e: KeyboardEvent) {
    if (!shown || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.shiftKey && view.scale > 1 && e.key.startsWith('Arrow')) {
      const dx = e.key === 'ArrowLeft' ? 48 : e.key === 'ArrowRight' ? -48 : 0
      const dy = e.key === 'ArrowUp' ? 48 : e.key === 'ArrowDown' ? -48 : 0
      setView({ ...view, ...pan(view.x + dx, view.y + dy, view.scale) })
      e.preventDefault()
      e.stopPropagation()
      return
    }
    switch (e.key) {
      case 'ArrowLeft':
        go(index - 1)
        break
      case 'ArrowRight':
        go(index + 1)
        break
      case 'Home':
        go(0)
        break
      case 'End':
        go(count - 1)
        break
      case '+':
      case '=':
        zoom(view.scale + 0.25)
        break
      case '-':
        zoom(view.scale - 0.25)
        break
      case '0':
        reset()
        break
      case 'r':
      case 'R':
        rotate()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  }

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || failed) return
    start.current = { id: e.pointerId, left: e.clientX, top: e.clientY, x: view.x, y: view.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    setMoving(true)
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const p = start.current
    if (!p || p.id !== e.pointerId || view.scale <= 1) return
    const offset = pan(p.x + e.clientX - p.left, p.y + e.clientY - p.top, view.scale)
    setView({ ...view, ...offset })
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    const p = start.current
    if (!p || p.id !== e.pointerId) return
    start.current = null
    setMoving(false)
    const dx = e.clientX - p.left,
      dy = e.clientY - p.top
    if (e.type === 'pointerup' && view.scale === 1 && Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.3))
      go(index - Math.sign(dx))
  }

  return (
    <div className="yuani-viewer-host" onKeyDown={navigate}>
      <Dialog open={shown} onOpenChange={onOpenChange} className="yuani-viewer" title={label}>
        {image && (
          <>
            <div
              ref={stage}
              className="yuani-viewer-stage"
              data-zoom={view.scale > 1 || undefined}
              data-moving={moving || undefined}
              onPointerDown={begin}
              onPointerMove={drag}
              onPointerUp={finish}
              onPointerCancel={finish}
              onLostPointerCapture={finish}
              onDoubleClick={() => zoom(view.scale === 1 ? 2 : 1)}
            >
              {failed ? (
                <span role="status">
                  {fallback ?? (
                    <>
                      <ImageOff size={28} aria-hidden />
                      图片加载失败
                    </>
                  )}
                  {(image.src || onRetry) && (
                    <button
                      type="button"
                      className="yuani-viewer-retry"
                      onClick={() => {
                        onRetry?.(image, index)
                        setFailed(!image.src)
                        retry((n) => n + 1)
                      }}
                    >
                      重新加载
                    </button>
                  )}
                </span>
              ) : (
                <div
                  className="yuani-viewer-motion"
                  key={index + '-' + revision + '-' + image.src}
                  aria-busy={!ready}
                >
                  {image.previewSrc && !ready && (
                    <img
                      alt=""
                      className="yuani-viewer-thumb"
                      src={image.previewSrc}
                      draggable={false}
                      onError={(e) => {
                        e.currentTarget.hidden = true
                      }}
                    />
                  )}
                  <img
                    ref={photo}
                    src={image.src || undefined}
                    alt={image.alt}
                    draggable={false}
                    data-vertical={odd || undefined}
                    loading={loading}
                    decoding="async"
                    onLoad={(e) => {
                      if (photo.current === e.currentTarget) setReady(true)
                    }}
                    onError={(e) => {
                      if (photo.current !== e.currentTarget) return
                      setFailed(true)
                      onLoadError?.(image, index)
                    }}
                    style={{
                      translate: view.x + 'px ' + view.y + 'px',
                      rotate: view.turn * 90 + 'deg',
                      scale: view.scale,
                    }}
                  />
                </div>
              )}
            </div>
            <div className="yuani-viewer-caption" aria-live="polite" aria-atomic="true">
              <span>{image.alt}</span>
              <span>
                {index + 1} / {count}
              </span>
            </div>
            <div className="yuani-viewer-tools" role="group" aria-label="预览操作">
              {count > 1 && (
                <button
                  type="button"
                  aria-label="上一张"
                  disabled={!loop && index === 0}
                  onClick={() => go(index - 1)}
                >
                  <ChevronLeft size={19} aria-hidden />
                </button>
              )}
              <button
                type="button"
                aria-label="缩小"
                disabled={failed || view.scale <= 1}
                onClick={() => zoom(view.scale - 0.25)}
              >
                <ZoomOut size={18} aria-hidden />
              </button>
              <button
                className="yuani-viewer-reset"
                type="button"
                aria-label="重置视图"
                title="重置视图"
                onClick={reset}
              >
                {Math.round(view.scale * 100)}%
              </button>
              <button
                type="button"
                aria-label="放大"
                disabled={failed || view.scale >= 4}
                onClick={() => zoom(view.scale + 0.25)}
              >
                <ZoomIn size={18} aria-hidden />
              </button>
              <button type="button" aria-label="顺时针旋转" disabled={failed} onClick={rotate}>
                <RotateCw size={18} aria-hidden />
              </button>
              {count > 1 && (
                <button
                  type="button"
                  aria-label="下一张"
                  disabled={!loop && index === count - 1}
                  onClick={() => go(index + 1)}
                >
                  <ChevronRight size={19} aria-hidden />
                </button>
              )}
            </div>
          </>
        )}
      </Dialog>
    </div>
  )
}
