import type { MotionOptions } from './motionFrames.ts'

export function watchTrigger(root: HTMLElement, options: MotionOptions, activate: (active: boolean) => void) {
  const { trigger, once = true } = options
  const listeners = new AbortController()
  const settings = { signal: listeners.signal }
  let observer: IntersectionObserver | undefined
  if (trigger === 'inView' && typeof IntersectionObserver === 'function') {
    let visible = false
    const reveal = (inside: boolean) => {
      if (visible === inside || listeners.signal.aborted) return
      visible = inside
      activate(visible)
      if (visible && once) {
        observer?.disconnect()
        listeners.abort()
      }
    }
    observer = new IntersectionObserver(([entry]) => reveal(entry.isIntersecting || root.matches(':focus-within')))
    observer.observe(root)
    root.addEventListener('focusin', () => reveal(true), settings)
  } else if (trigger === 'hover') {
    let inside = false
    let focused = false
    root.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return
      inside = true
      activate(true)
    }, settings)
    root.addEventListener('pointerleave', () => {
      inside = false
      if (!focused) activate(false)
    }, settings)
    root.addEventListener('focusin', () => {
      focused = root.querySelector(':focus-visible') !== null || root.matches(':focus-visible')
      if (focused) activate(true)
    }, settings)
    root.addEventListener('focusout', (event) => {
      if (root.contains(event.relatedTarget as Node | null)) return
      focused = false
      if (!inside) activate(false)
    }, settings)
  } else if (trigger === 'press') {
    const release = () => activate(false)
    root.addEventListener('pointerdown', (event) => {
      if (event.isPrimary && event.button === 0) activate(true)
    }, settings)
    root.addEventListener('keydown', (event) => {
      if (event.key === ' ' || event.key === 'Enter') activate(true)
    }, settings)
    root.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Enter') release()
    }, settings)
    root.addEventListener('focusout', release, settings)
    window.addEventListener('pointerup', release, settings)
    window.addEventListener('pointercancel', release, settings)
    window.addEventListener('blur', release, settings)
  }
  return () => {
    observer?.disconnect()
    listeners.abort()
  }
}
