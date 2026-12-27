import { useLayoutEffect, useRef } from 'react'

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger'

// Toast and Notification can share a screen edge. Only stack cards whose horizontal spans intersect.
const layers = new Set<HTMLElement>()
function arrange() {
  const bounds = Array.from(layers, (node) => ({
    node,
    top: node.dataset.placement?.startsWith('top'),
    rect: node.getBoundingClientRect(),
    height: node.offsetHeight,
  }))
  const placed: { top?: boolean; left: number; right: number; end: number }[] = []
  for (const { node, top, rect, height } of bounds) {
    let offset = 0
    for (const prev of placed) {
      if (prev.top === top && prev.left < rect.right + 10 && rect.left < prev.right + 10)
        offset = Math.max(offset, prev.end)
    }
    node.style.setProperty('--yuani-layer-offset', offset + 'px')
    placed.push({ top, left: rect.left, right: rect.right, end: offset + height + 12 })
  }
}

export function useNoticeLayer(
  open: boolean,
  onOpenChange: (visible: boolean) => void,
  placement: string,
  duration: number,
) {
  const root = useRef<HTMLDivElement>(null)
  const change = useRef(onOpenChange)
  useLayoutEffect(() => {
    change.current = onOpenChange
  })
  useLayoutEffect(() => {
    if (!open) return
    const node = root.current!
    const before = document.activeElement
    node.showPopover?.()
    layers.add(node)
    arrange()
    const observer = new ResizeObserver(arrange)
    observer.observe(node)
    window.addEventListener('resize', arrange)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', arrange)
      layers.delete(node)
      const restore = node.contains(document.activeElement)
      if (node.isConnected) node.hidePopover?.()
      if (restore && before instanceof HTMLElement && before.isConnected)
        before.focus({ preventScroll: true })
      arrange()
    }
  }, [open, placement])
  useLayoutEffect(() => {
    if (!open || !Number.isFinite(duration) || duration <= 0) return
    const node = root.current!
    let remaining = duration,
      started = 0,
      disposed = false,
      timer: number | undefined
    node.style.setProperty('--yuani-layer-duration', duration + 'ms')
    function sync() {
      if (disposed) return
      const paused = document.hidden || node.matches(':hover,:focus-within')
      node.toggleAttribute('data-paused', paused)
      if (paused && timer !== undefined) {
        clearTimeout(timer)
        timer = undefined
        remaining -= performance.now() - started
      } else if (!paused && timer === undefined) {
        started = performance.now()
        timer = window.setTimeout(() => change.current(false), remaining)
      }
    }
    function afterFocus() {
      queueMicrotask(sync)
    }
    sync()
    node.addEventListener('pointerenter', sync)
    node.addEventListener('pointerleave', sync)
    node.addEventListener('focusin', sync)
    node.addEventListener('focusout', afterFocus)
    document.addEventListener('visibilitychange', sync)
    return () => {
      disposed = true
      clearTimeout(timer)
      node.removeEventListener('pointerenter', sync)
      node.removeEventListener('pointerleave', sync)
      node.removeEventListener('focusin', sync)
      node.removeEventListener('focusout', afterFocus)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [open, duration])

  return root
}
