import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { box, fit, type Camera, type DiagramNode, type Point } from './diagramGeometry.ts'

type Gesture = Point & { pointer: number; camera: Camera; node?: DiagramNode }
type Placement = Point & { id: string }
const arrows: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

export function useDiagramView(
  nodes: readonly DiagramNode[],
  height: number,
  snap: number,
  onMove?: (id: string, position: Point) => void,
) {
  const stage = useRef<HTMLDivElement>(null)
  const [width, resize] = useState(412)
  const [camera, setCamera] = useState<Camera>()
  const [preview, setPreview] = useState<Placement>()
  const [panning, setPanning] = useState(false)
  const gesture = useRef<Gesture | null>(null)
  const moved = useRef(false)
  const view = camera ?? fit(nodes, width, height)
  const unit = Number.isFinite(snap) && snap > 0 ? snap : 1
  const quantize = (n: number) => Math.round(n / unit) * unit
  const reset = () => setCamera(undefined)
  const zoom = (ratio: number) => setCamera({ ...view, zoom: Math.max(0.1, Math.min(3, view.zoom * ratio)) })

  useLayoutEffect(() => {
    const node = stage.current!
    function measure() {
      if (node.clientWidth) resize(node.clientWidth)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Only shift the camera if a focused node would be hidden by the clipped canvas.
  function reveal(p: Point) {
    const outside =
      Math.abs(p.x - view.x) + box.w / 2 > width / view.zoom / 2 ||
      Math.abs(p.y - view.y) + box.h / 2 > height / view.zoom / 2
    if (outside) setCamera({ x: p.x, y: p.y, zoom: view.zoom })
  }
  function start(event: PointerEvent<HTMLElement>, node?: DiagramNode) {
    if (!event.isPrimary || event.button !== 0) return
    moved.current = false
    if (node && !onMove) return
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = {
      pointer: event.pointerId,
      camera: view,
      node,
      x: event.clientX,
      y: event.clientY,
    }
  }
  function update(event: PointerEvent<HTMLElement>) {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    const dx = event.clientX - g.x,
      dy = event.clientY - g.y
    if (!moved.current && Math.hypot(dx, dy) < 4) return
    moved.current = true
    const { node, camera } = g
    if (!node) {
      setPanning(true)
      setCamera({ zoom: camera.zoom, x: camera.x - dx / camera.zoom, y: camera.y - dy / camera.zoom })
      return
    }
    const position = { x: quantize(node.x + dx / camera.zoom), y: quantize(node.y + dy / camera.zoom) }
    setPreview({ id: node.id, ...position })
    return position
  }
  function end(event: PointerEvent<HTMLElement>, commit: boolean) {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    if (commit && g.node) {
      const next = update(event)
      if (next && (next.x !== g.node.x || next.y !== g.node.y)) {
        setCamera(g.camera)
        onMove?.(g.node.id, next)
        reveal(next)
      }
    } else if (!commit && panning) setCamera(g.camera)
    gesture.current = null
    setPreview(undefined)
    setPanning(false)
  }
  function keys(event: KeyboardEvent, node?: DiagramNode) {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const vector = arrows[event.key]
    if (vector) {
      if (node && onMove) {
        const step = unit * (event.shiftKey ? 4 : 1)
        const position = { x: quantize(node.x + vector.x * step), y: quantize(node.y + vector.y * step) }
        setCamera(view)
        onMove(node.id, position)
        reveal(position)
      } else {
        setCamera({ ...view, x: view.x + (vector.x * 40) / view.zoom, y: view.y + (vector.y * 40) / view.zoom })
      }
    } else if (event.key === '+' || event.key === '=') zoom(1.25)
    else if (event.key === '-') zoom(0.8)
    else if (event.key === 'Home') reset()
    else if (event.key === 'Escape' && gesture.current) {
      if (!gesture.current.node) setCamera(gesture.current.camera)
      gesture.current = null
      setPreview(undefined)
      setPanning(false)
    } else return
    event.preventDefault()
    event.stopPropagation()
  }
  return { stage, view, start, update, end, reset, zoom, reveal, keys, panning, preview, moved }
}
