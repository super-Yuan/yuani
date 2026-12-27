// A top-layer panel doesn't move with its anchor. Layout shifts and transforms
// do not send scroll or resize events. Only track while the panel is visible.
export function watchAnchor(trigger: HTMLElement, position: () => void, close: () => void) {
  let previous = trigger.getBoundingClientRect()
  let frame: number
  let released = false
  function track() {
    const rect = trigger.getBoundingClientRect()
    if (
      rect.left !== previous.left ||
      rect.top !== previous.top ||
      rect.width !== previous.width ||
      rect.height !== previous.height
    ) {
      previous = rect
      position()
    }
    if (!released) frame = requestAnimationFrame(track)
  }
  frame = requestAnimationFrame(track)
  // The trigger may still be within the viewport after it has scrolled out of
  // an inner drawer, table or panel. Its overlay must not float above that clip.
  const clipping =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((entries) => {
          if (!released && !entries.at(-1)?.isIntersecting) close()
        })
      : undefined
  clipping?.observe(trigger)
  return () => {
    released = true
    cancelAnimationFrame(frame)
    clipping?.disconnect()
  }
}

// Native popovers retain the local theme and sit above clipping containers and dialogs.
export function anchorPopover(
  trigger: HTMLElement,
  panel: HTMLElement,
  close: () => void,
  options: { width?: number; maxHeight?: number; minHeight?: number; fixedHeight?: number } = {},
) {
  if (typeof panel.showPopover === 'function' && !panel.matches(':popover-open')) panel.showPopover()
  const viewport = window.visualViewport
  function dismissClipped() {
    if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true })
    close()
  }
  function position() {
    const { left, top, width, bottom } = trigger.getBoundingClientRect()
    const x = viewport?.offsetLeft ?? 0
    const y = viewport?.offsetTop ?? 0
    const right = x + (viewport?.width ?? document.documentElement.clientWidth)
    const edge = y + (viewport?.height ?? window.innerHeight)
    if (!trigger.getClientRects().length || bottom <= y || top >= edge || left >= right || left + width <= x)
      return dismissClipped()
    const gutter = 8
    const targetWidth = Math.min(options.width ?? Math.max(168, width), right - x - 2 * gutter)
    const start = Math.max(x + gutter, Math.min(left, right - targetWidth - gutter))
    const above = top - y - 2 * gutter
    const below = edge - bottom - 2 * gutter
    panel.style.width = targetWidth + 'px'
    const height = options.fixedHeight ?? Math.min(options.maxHeight ?? 308, panel.scrollHeight + 2)
    // Keep picker headers, actions and at least a few rows together on short
    // screens. Lists tied to a text input must leave the input unobstructed.
    if (Math.max(above, below) < (options.fixedHeight ?? Math.min(options.minHeight ?? 0, height))) {
      const available = Math.max(0, edge - y - 2 * gutter)
      const size = Math.min(height, available)
      panel.dataset.side = 'center'
      panel.style.maxHeight = size + 'px'
      panel.style.left =
        Math.max(x + gutter, Math.min(left + (width - targetWidth) / 2, right - targetWidth - gutter)) + 'px'
      panel.style.top = y + gutter + (available - size) / 2 + 'px'
      panel.style.transformOrigin = 'center'
      return
    }
    const up = below < height && above > below
    const size = Math.min(height, Math.max(0, up ? above : below))
    panel.dataset.side = up ? 'top' : 'bottom'
    panel.style.maxHeight = size + 'px'
    panel.style.left = start + 'px'
    panel.style.top = (up ? top - gutter - size : bottom + gutter) + 'px'
    panel.style.transformOrigin =
      Math.min(targetWidth, left + width / 2 - start) + 'px ' + (up ? 'bottom' : 'top')
  }
  function outside(e: Event) {
    if (!e.composedPath().includes(panel) && !e.composedPath().includes(trigger)) close()
  }
  function scroll(e: Event) {
    if (e.target !== panel) position()
  }
  position()
  const stop = watchAnchor(trigger, position, dismissClipped)
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside, true)
  document.addEventListener('scroll', scroll, true)
  window.addEventListener('resize', position)
  viewport?.addEventListener('resize', position)
  viewport?.addEventListener('scroll', position)
  return () => {
    stop()
    document.removeEventListener('pointerdown', outside, true)
    document.removeEventListener('focusin', outside, true)
    document.removeEventListener('scroll', scroll, true)
    window.removeEventListener('resize', position)
    viewport?.removeEventListener('resize', position)
    viewport?.removeEventListener('scroll', position)
  }
}
