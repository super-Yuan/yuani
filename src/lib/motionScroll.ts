import { bounded, type MotionScroll } from './motionFrames.ts'

export function scrollFraction(ratio: number, options: MotionScroll) {
  const start = bounded(options.start, 0, 1, 0)
  const end = bounded(options.end, 0, 1, 1)
  return start === end ? Number(ratio >= start) : bounded((ratio - start) / (end - start), 0, 1, 0)
}

export function watchScroll(
  root: HTMLElement,
  setting: true | MotionScroll,
  seek: (progress: number) => void,
) {
  const options = setting === true ? {} : setting
  const horizontal = options.axis === 'x'
  let pane: HTMLElement | null = options.source === 'window' ? null : root.parentElement
  while (pane && pane !== document.body) {
    const style = getComputedStyle(pane)
    if (/auto|scroll|overlay/.test(horizontal ? style.overflowX : style.overflowY)) break
    pane = pane.parentElement
  }
  const viewport = !pane || pane === document.body
  const container = viewport ? (document.scrollingElement ?? document.documentElement) : pane!
  const target = viewport ? window : container
  let frame = 0
  let previous = -1
  function measure() {
    frame = 0
    const span = horizontal
      ? container.scrollWidth - container.clientWidth
      : container.scrollHeight - container.clientHeight
    const distance = horizontal ? Math.abs(container.scrollLeft) : container.scrollTop
    const progress = scrollFraction(span > 0 ? distance / span : 0, options)
    if (previous !== progress) {
      previous = progress
      seek(progress)
    }
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(request) : undefined
  resize?.observe(container)
  if (viewport && document.body) resize?.observe(document.body)
  else for (const item of Array.from(container.children)) resize?.observe(item)
  target.addEventListener('scroll', request, { passive: true })
  window.addEventListener('resize', request)
  request()
  return () => {
    resize?.disconnect()
    target.removeEventListener('scroll', request)
    window.removeEventListener('resize', request)
    cancelAnimationFrame(frame)
  }
}
