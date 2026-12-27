export type OverlayLimits = {
  width?: number
  height?: number
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number
}
type Side = 'left' | 'right' | 'bottom' | undefined
const px = (n: number) => n + 'px'
const positive = (n: number | undefined, fallback: number) =>
  n != null && Number.isFinite(n) && n > 0 ? n : fallback
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// Native modals occupy the top layer. Device previews supply horizontal insets
// even when the dialog's React or Vue parent is a scrollable container.
function limits(el: HTMLDialogElement, side: Side, options: OverlayLimits) {
  const css = getComputedStyle(el)
  const left = parseFloat(css.getPropertyValue('--preview-left')) || 0
  const right = document.documentElement.clientWidth - (parseFloat(css.getPropertyValue('--preview-right')) || 0)
  const bottom = window.innerHeight
  const maxW = Math.max(1, Math.min(right - left - (side ? 20 : 32), positive(options.maxWidth, Infinity)))
  const maxH = Math.max(1, Math.min(bottom - 32, positive(options.maxHeight, Infinity)))
  const minW = Math.min(maxW, positive(options.minWidth, 272))
  const minH = Math.min(maxH, positive(options.minHeight, 168))
  return { left, right, bottom, minW, minH, maxW, maxH }
}

export function resetOverlay(el: HTMLDialogElement, side: Side, options: OverlayLimits) {
  const { minW, maxW, minH, maxH } = limits(el, side, options)
  el.style.removeProperty('translate')
  el.style.removeProperty('height')
  el.style.removeProperty('width')
  if (side !== 'bottom' && (options.width || options.minWidth || options.maxWidth)) {
    el.style.width = px(clamp(positive(options.width, side ? 424 : 452), minW, maxW))
  }
  if ((!side || side === 'bottom') && (options.height || options.minHeight || options.maxHeight)) {
    el.style.height = px(clamp(positive(options.height, el.offsetHeight || 320), minH, maxH))
  }
}

// Snapshot once per gesture. The returned function only writes styles so a
// pointer move never forces a second synchronous layout.
export function overlayGesture(el: HTMLDialogElement, side: Side, options: OverlayLimits, resize: boolean) {
  const { left, right, bottom, minW, maxW, minH, maxH } = limits(el, side, options)
  const rect = el.getBoundingClientRect()
  return (dx: number, dy: number) => {
    if (side) {
      if (side === 'bottom') el.style.height = px(clamp(rect.height - dy, minH, maxH))
      else el.style.width = px(clamp(rect.width + (side === 'left' ? dx : -dx), minW, maxW))
      return
    }
    const w = resize ? clamp(rect.width + dx, minW, Math.min(maxW, right - rect.left)) : rect.width
    const h = resize ? clamp(rect.height + dy, minH, Math.min(maxH, bottom - rect.top)) : rect.height
    if (resize) {
      el.style.width = px(w)
      el.style.height = px(h)
    }
    const x = clamp(rect.left + (resize ? 0 : dx), left, right - w)
    const y = clamp(rect.top + (resize ? 0 : dy), 0, bottom - h)
    el.style.translate = px(x - (right + left - w) / 2) + ' ' + px(y - (bottom - h) / 2)
  }
}
