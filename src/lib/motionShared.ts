type Box = { left: number; top: number; width: number; height: number }
type Snapshot = {
  box: Box
  scope: Element
  id: string
  scroll: { x: number; y: number }
}
const sessions = new WeakMap<Element, Map<string, Snapshot>>()

function rect(node: HTMLElement): Box {
  const box = node.getBoundingClientRect()
  return { left: box.left, top: box.top, width: box.width, height: box.height }
}

function scrollOffset(node: HTMLElement) {
  let x = 0
  let y = 0
  for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement) {
    x += ancestor.scrollLeft
    y += ancestor.scrollTop
  }
  return { x, y }
}

// Only geometry crosses between mounts. A released source lives until the end
// of the current commit. No cloned controls, listeners or stale global ids.
export function sharedTransition(root: HTMLElement) {
  let current: Snapshot | undefined
  function release() {
    const last = current
    if (!last) return
    current = undefined
    if (root.isConnected && root.getClientRects().length) {
      last.box = rect(root)
      last.scroll = scrollOffset(root)
    }
    const entries = sessions.get(last.scope)
    queueMicrotask(() => {
      if (entries?.get(last.id) === last) entries.delete(last.id)
    })
  }
  function update(id: string, running: boolean) {
    const scope = root.closest('[data-motion-scope]') ?? root.ownerDocument.documentElement
    if (current && (current.id !== id || current.scope !== scope)) release()
    const entries = sessions.get(scope) ?? new Map<string, Snapshot>()
    sessions.set(scope, entries)
    const previous = entries.get(id)
    const next = rect(root)
    const scroll = scrollOffset(root)
    const source = previous && { ...previous.box }
    if (current && source && current === previous) {
      // Scrolling the page or its table is not a layout transition.
      source.left += current.scroll.x - scroll.x
      source.top += current.scroll.y - scroll.y
    }
    if (running && current && source) {
      // The animated transform has origin 0 0. Recover the final layout rect,
      // retaining the current visual offset for an interrupted transition.
      const matrix = new DOMMatrixReadOnly(
        getComputedStyle(root).transform === 'none' ? undefined : getComputedStyle(root).transform,
      )
      next.left -= matrix.e
      next.top -= matrix.f
      next.width /= matrix.a || 1
      next.height /= matrix.d || 1
      if (
        Math.abs(source.left - next.left) < 0.5 &&
        Math.abs(source.top - next.top) < 0.5 &&
        Math.abs(current.box.width - next.width) < 0.5 &&
        Math.abs(current.box.height - next.height) < 0.5
      )
        return
      source.left += matrix.e
      source.top += matrix.f
      source.width *= matrix.a
      source.height *= matrix.d
    }
    current = { id, scope, box: next, scroll }
    entries.set(id, current)
    if (!source || !source.width || !source.height || !next.width || !next.height) return
    const dx = source.left - next.left
    const dy = source.top - next.top
    if (
      Math.abs(dx) < 0.5 &&
      Math.abs(dy) < 0.5 &&
      Math.abs(next.width - source.width) < 0.5 &&
      Math.abs(next.height - source.height) < 0.5
    )
      return
    const transform =
      'translate(' +
      dx +
      'px,' +
      dy +
      'px) scale(' +
      source.width / next.width +
      ',' +
      source.height / next.height +
      ')'
    return [
      { transformOrigin: '0 0', transform },
      { transformOrigin: '0 0', transform: 'translate(0px,0px) scale(1,1)' },
    ]
  }
  return { update, release }
}
