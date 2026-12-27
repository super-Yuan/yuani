import { motionTiming, type MotionOptions } from './motionFrames.ts'

export function motionChildren(root: HTMLElement) {
  return Array.from(root.children).filter((node): node is HTMLElement => node instanceof HTMLElement)
}

// Track layout in the parent's coordinate space. The individual translate property
// lets a reorder run alongside an entrance transform without cloning a focused child.
export function watchLayout(root: HTMLElement, getOptions: () => MotionOptions, disabled: () => boolean) {
  const moving = new Map<HTMLElement, Animation>()
  let width = root.clientWidth
  let previous = measure()
  function measure() {
    const positions = new Map<HTMLElement, { x: number; y: number }>()
    const left = root.offsetLeft
    const top = root.offsetTop
    for (const node of motionChildren(root)) {
      const relative = node.offsetParent === root.offsetParent
      positions.set(node, { x: node.offsetLeft - (relative ? left : 0), y: node.offsetTop - (relative ? top : 0) })
    }
    return positions
  }
  function reset() {
    moving.forEach((animation) => animation.cancel())
    moving.clear()
  }
  function refresh() {
    const next = measure()
    const options = getOptions()
    const timing = motionTiming(options)
    // A viewport resize reflows the entire container. Carrying an old X delta
    // into the narrower column would transiently overflow the new viewport.
    const resized = width !== root.clientWidth
    width = root.clientWidth
    if (!resized && !disabled() && timing.duration && options.show !== false) {
      const deltas = []
      for (const [node, position] of next) {
        const from = previous.get(node)
        if (!from || (from.x === position.x && from.y === position.y)) continue
        const offset = moving.has(node) ? getComputedStyle(node).translate.split(' ') : []
        const x = from.x - position.x + (parseFloat(offset[0]) || 0)
        const y = from.y - position.y + (parseFloat(offset[1]) || 0)
        deltas.push({ node, x, y })
      }
      for (const [node, animation] of moving) {
        if (!next.has(node)) {
          animation.cancel()
          moving.delete(node)
        }
      }
      for (const { node, x, y } of deltas) {
        moving.get(node)?.cancel()
        const animation = node.animate(
          [{ translate: x + 'px ' + y + 'px' }, { translate: '0px 0px' }],
          { duration: timing.duration, easing: timing.easing },
        )
        moving.set(node, animation)
        animation.onfinish = () => {
          if (moving.get(node) === animation) moving.delete(node)
        }
      }
    } else reset()
    previous = next
  }
  const observer = new MutationObserver(refresh)
  observer.observe(root, { childList: true })
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(refresh) : undefined
  resize?.observe(root)
  return {
    reset,
    destroy() {
      observer.disconnect()
      resize?.disconnect()
      reset()
    },
  }
}
