import { advanceCursor, smoothStep as ease } from './agentCursorTiming.ts'
import { mark } from './brandMark.ts'
import { motionQuery, reducedMotion } from './motion.ts'

export type AgentCursorStep = {
  stage: 'choose' | 'layout' | 'bind' | 'link'
  label: string
  target: string
  source?: string
  span?: 6 | 12
}

// Studio supplies measured DOM anchors and display names. Components resolve
// their own scoped anchor IDs before handing them to the same motion engine.
type CursorCue = {
  stage: AgentCursorStep['stage']
  label: string
  source?: string
  target?: string
  span?: number
}

type Point = { x: number; y: number }
type Anchors = {
  source?: HTMLElement
  field?: HTMLElement
  origin?: HTMLElement
  path?: SVGPathElement
}
const last = new WeakMap<HTMLElement, Point & { at: number }>()
const verbs = { choose: '选择', layout: '放置', bind: '绑定', link: '联动' }
const clamp = (n: number, min = 0, max = 1) => Math.min(Math.max(min, n), max)
// Raise the middle of the arc. Its peak never exceeds a quarter of the travel.
function arc(a: Point, b: Point, t: number, lift: number) {
  const d = Math.min(lift, Math.hypot(b.x - a.x, b.y - a.y) * 0.24) * 4 * t * (1 - t)
  return { x: a.x + (b.x - a.x) * t - d * 0.23, y: a.y + (b.y - a.y) * t - d }
}

function makeLayer(cue: CursorCue) {
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.inert = true
  layer.hidden = true
  layer.dataset.aiCursor = ''
  layer.dataset.cursorStage = cue.stage
  const part = (name: string, parent: HTMLElement = layer) => {
    const node = document.createElement('span')
    node.className = 'yac-' + name
    parent.append(node)
    return node
  }
  const trail = [part('wake'), part('wake'), part('wake')]
  const pin = part('pin')
  const tip = part('pointer')
  tip.dataset.cursorPointer = ''
  part('ring', tip)
  const arrow = part('nib', tip)
  // Only the fixed brand geometry goes into SVG. Field labels are plain text.
  arrow.innerHTML =
    '<svg viewBox="-3 -3 32 35" fill="currentColor"><path d="M0 2Q-.5 -1 2 .3L24 13.5Q26 15 23 16L14.3 17.5L10.2 26.2Q9 28.5 7.8 26Z" stroke="white" stroke-linejoin="round" stroke-width="2.2"/><path d="M3 4L14 16L9 24Z" fill="white" opacity=".27"/></svg>'
  const badge = part('badge', tip)
  badge.innerHTML =
    '<svg viewBox="0 0 100 100" fill="currentColor"><path d="' +
    mark.wing +
    '"/><path d="' +
    mark.fold +
    '"/><path d="' +
    mark.dot +
    '"/></svg>'
  const title = cue.stage === 'bind' ? cue.source : cue.stage === 'link' ? cue.target : cue.label
  part('name', badge).textContent = 'AI · ' + verbs[cue.stage] + (title ?? '')
  const ghost = part('lift', tip)
  ghost.dataset.cursorGhost = ''
  if (cue.stage === 'layout' || cue.stage === 'bind') {
    if (cue.stage === 'layout') {
      const mini = part('mini', ghost)
      mini.dataset.kind = /柱|条形/.test(cue.label) ? 'bars' : /饼|环/.test(cue.label) ? 'pie' : 'grid'
      for (let i = 0; i < 4; i++) part('cell', mini)
    } else {
      part('grip', ghost)
      part('field-icon', ghost).innerHTML =
        '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><ellipse cx="8" cy="3.5" rx="5.5" ry="2.2"/><path d="M2.5 3.5v9c0 3 11 3 11 0v-9M2.5 8c0 3 11 3 11 0"/></svg>'
    }
    part('payload', ghost).textContent = cue.stage === 'bind' ? (cue.source ?? cue.label) : cue.label
    if (cue.stage === 'layout' && cue.span) part('span', ghost).textContent = cue.span + ' 列'
  }
  return { layer, tip, trail, badge, ghost, pin }
}

// The overlay has no listeners on the controls and never clones their contents.
// Both framework hosts (and the motion guide) feed it measured DOM anchors.
export function createAgentCursor(
  canvas: HTMLElement,
  cue: CursorCue,
  duration: number,
  onFinish?: () => void,
) {
  const { layer, tip, trail, badge, ghost, pin } = makeLayer(cue)
  const { stage } = cue
  const previous = last.get(canvas)
  const payload = stage === 'layout' || stage === 'bind'
  let entry: Point | undefined
  let from: Point,
    to: Point,
    w = 0,
    h = 0,
    labelWidth = 0
  let route: SVGPathElement | undefined,
    length = 0,
    pathData: string | null = null
  let frame = 0,
    elapsed = 0,
    tick = 0,
    ready = false,
    lean = 0
  let prior: Point | undefined
  const wake: Point[] = []
  canvas.dataset.cursorAction = 'move'
  canvas.append(layer)

  function draw(dt: number) {
    const t = elapsed / duration
    const drag = payload || length > 0
    const press = drag ? 0.265 : 0.48
    const lift = drag ? 0.365 : 0.615
    const release = drag ? 0.825 : lift
    const progress = ease((t - lift) / (release - lift || 1))
    const gesture =
      t < press ? 'move' : t < lift ? 'press' : t < release ? 'drag' : t < release + 0.09 ? 'drop' : 'rest'
    // Read path geometry once, before any writes. Dots follow the same tip,
    // not separately sampled curves (particularly expensive on a live SVG).
    const p =
      t < press
        ? arc(entry!, from, ease(t / press), 36)
        : !drag || t < lift
          ? from
          : t >= release
            ? to
            : route && length
              ? route.getPointAtLength(length * progress)
              : arc(from, to, progress, stage === 'layout' ? 46 : 32)
    const x = clamp(p.x, 2, w - 2),
      y = clamp(p.y, 2, h - 2)
    const velocity = (x - (prior?.x ?? x)) / Math.max(1, dt)
    lean += (clamp(velocity * 7, -11, 11) - lean) * (1 - Math.exp(-dt / 54))
    if (gesture !== layer.dataset.cursorGesture) {
      layer.dataset.cursorGesture = gesture
      canvas.dataset.cursorAction = gesture
    }
    if (route && length) route.ownerSVGElement?.style.setProperty('--yac-drawn', String(progress * 100))
    tip.style.transform = `translate3d(${x}px,${y}px,0)`
    tip.style.setProperty('--yac-lean', lean.toFixed(2) + 'deg')
    // Slide the caption along the boundary instead of flipping the pointer
    // and its entire payload to the opposite side mid-drag.
    tip.style.setProperty('--yac-offset', Math.min(17, w - labelWidth - 6 - x) + 'px')
    const margin = payload ? 54 : 37
    const offsetY = Math.min(23, h - margin - y)
    tip.style.setProperty('--yac-top', offsetY + 'px')
    let tail: Point = { x, y }
    trail.forEach((dot, i) => {
      const q = (wake[i] ??= { x, y })
      const follow = 1 - Math.exp(-dt / 23)
      q.x += (tail.x - q.x) * follow
      q.y += (tail.y - q.y) * follow
      tail = q
      dot.style.transform = `translate3d(${q.x}px,${q.y}px,0) scale(${1 - i * 0.22})`
      dot.style.opacity = String(Math.min(0.45, Math.hypot(q.x - x, q.y - y) / 58) * (1 - i * 0.26))
    })
    prior = { x, y }
  }
  function animate(now: number) {
    frame = 0
    if (!ready || !canvas.isConnected || canvas.hasAttribute('data-cursor-paused')) return
    const dt = tick ? now - tick : 0
    const before = elapsed
    elapsed = advanceCursor(before, dt, duration, Number(canvas.dataset.cursorRate ?? 1))
    tick = now
    draw(elapsed - before)
    if (elapsed < duration) frame = requestAnimationFrame(animate)
    else onFinish?.()
  }
  function resume() {
    cancelAnimationFrame(frame)
    frame = tick = 0
    if (ready && elapsed < duration && !canvas.hasAttribute('data-cursor-paused'))
      frame = requestAnimationFrame(animate)
  }
  const pause = new MutationObserver(resume)
  pause.observe(canvas, { attributes: true, attributeFilter: ['data-cursor-paused'] })
  function measure({ source, field, origin, path }: Anchors) {
    if (!source) {
      layer.hidden = true
      ready = false
      return
    }
    if (layer.hidden) layer.hidden = false
    const r = layer.getBoundingClientRect()
    if (!r.width || !r.height) {
      layer.hidden = true
      ready = false
      return
    }
    const rect = source.getBoundingClientRect()
    w = layer.offsetWidth
    h = layer.offsetHeight
    const sx = w / r.width
    const sy = h / r.height
    layer.style.setProperty('--yac-width', Math.max(1, w - 12) + 'px')
    labelWidth = Math.max(badge.offsetWidth, ghost.offsetWidth)
    const spot = (box: DOMRect, fx: number, fy: number) => ({
      x: (box.left - r.left + box.width * fx) * sx,
      y: (box.top - r.top + box.height * fy) * sy,
    })
    const header = spot(rect, 0.23, Math.min(0.5, 32 / rect.height))
    const d = path?.getAttribute('d') ?? null
    if (path !== route || d !== pathData) {
      pathData = d
      route = path
      length = route && d ? route.getTotalLength() : 0
    }
    if (route && length) {
      from = route.getPointAtLength(0)
      to = route.getPointAtLength(length)
    } else if (payload) {
      // After pickup, a fresh batch of rows may move the original heading.
      // Only the destination should track those layout changes.
      if (!ready || elapsed < duration * 0.365)
        from = origin
          ? spot(origin.getBoundingClientRect(), 0.62, 0.59)
          : stage === 'bind'
            ? spot(rect, 0.74, Math.min(0.74, 117 / rect.height))
            : header
      to =
        stage === 'layout'
          ? spot(rect, 0.58, 0.47)
          : field
            ? spot(field.getBoundingClientRect(), 0.74, 0.75)
            : header
    } else from = to = header
    entry ??=
      previous &&
      performance.now() - previous.at < 540 &&
      (stage !== 'choose' || Math.hypot(previous.x - from.x, previous.y - from.y) > 16)
        ? previous
        : {
            x: clamp(from.x + (from.x > w / 2 ? -1 : 1) * Math.min(172, w * 0.42), 10, w - 20),
            y: clamp(from.y + 84, 12, h - 28),
          }
    pin.style.transform = `translate3d(${to.x}px,${to.y}px,0)`
    if (!ready) {
      ready = true
      draw(0)
      resume()
    } else if (!frame) draw(0)
  }
  return {
    measure,
    dispose() {
      pause.disconnect()
      cancelAnimationFrame(frame)
      if (prior) last.set(canvas, { ...prior, at: performance.now() })
      delete canvas.dataset.cursorAction
      layer.remove()
    },
  }
}

// Prefer the gutter between neighbouring cards. For far-apart rows, run
// down the outer margin rather than drawing across the intervening controls.
function route(a: DOMRect, b: DOMRect, box: DOMRect, sx: number, sy: number) {
  const top = Math.max(a.top, b.top)
  const bottom = Math.min(a.bottom, b.bottom)
  const left = Math.max(a.left, b.left)
  const right = Math.min(a.right, b.right)
  if (bottom > top && right > left) return
  const point = (x: number, y: number) =>
    Math.round((x - box.left) * sx) + ' ' + Math.round((y - box.top) * sy)
  if (bottom > top) {
    const start = a.left < b.left ? a.right : a.left
    const end = a.left < b.left ? b.left : b.right
    if (left - right > 56) {
      const from = (a.left + a.right) / 2
      const to = (b.left + b.right) / 2
      const rail = Math.max(box.top + 5, Math.min(a.top, b.top) - 8)
      const bend = Math.sign(to - from) * 14
      return (
        `M${point(from, a.top)} Q${point(from, rail)} ${point(from + bend, rail)} ` +
        `L${point(to - bend, rail)} Q${point(to, rail)} ${point(to, b.top)}`
      )
    }
    const middle = (start + end) / 2
    const offset = Math.min((bottom - top) / 4, 28)
    const from = top + offset
    const to = top + 3 * offset
    return `M${point(start, from)} C${point(middle, from)} ${point(middle, to)} ${point(end, to)}`
  }
  const start = a.top < b.top ? a.bottom : a.top
  const end = a.top < b.top ? b.top : b.bottom
  if (top - bottom < 56) {
    const middle = (start + end) / 2
    const offset = Math.min((right - left) / 4, 36)
    const from = offset > 0 ? (left + right) / 2 - offset : (a.left + a.right) / 2
    const to = offset > 0 ? (left + right) / 2 + offset : (b.left + b.right) / 2
    return `M${point(from, start)} C${point(from, middle)} ${point(to, middle)} ${point(to, end)}`
  }
  const onLeft = a.left + b.left - box.left * 2 <= box.right * 2 - a.right - b.right
  const rail = onLeft ? box.left + 6 : box.right - 6
  const from = onLeft ? a.left : a.right
  const to = onLeft ? b.left : b.right
  const y1 = a.top + Math.min(a.height / 2, 40)
  const y2 = b.top + Math.min(b.height / 2, 40)
  const bend = Math.sign(y2 - y1) * 15
  return (
    `M${point(from, y1)} Q${point(rail, y1)} ${point(rail, y1 + bend)} ` +
    `L${point(rail, y2 - bend)} Q${point(rail, y2)} ${point(to, y2)}`
  )
}

export function createCursorConnector() {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('data-assembly-route', '')
  svg.setAttribute('aria-hidden', 'true')
  const paths = ['halo', 'track', 'ends', 'tail', 'glow', 'beam', 'pulse'].map((name) => {
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('class', 'yac-' + name)
    path.setAttribute('pathLength', '100')
    svg.append(path)
    return path
  })
  const arrow = document.createElementNS(ns, 'path')
  arrow.setAttribute('visibility', 'hidden')
  arrow.setAttribute('class', 'yac-arrow')
  arrow.setAttribute('d', 'M-4 -3 L0 0 L-4 3')
  const landing = document.createElementNS(ns, 'circle')
  landing.setAttribute('visibility', 'hidden')
  landing.setAttribute('class', 'yac-landing')
  landing.setAttribute('r', '7')
  svg.append(arrow, landing)
  return {
    svg,
    path: paths[0],
    draw(source: HTMLElement, target: HTMLElement) {
      const bounds = svg.getBoundingClientRect()
      const d = route(
        source.getBoundingClientRect(),
        target.getBoundingClientRect(),
        bounds,
        svg.clientWidth / bounds.width || 1,
        svg.clientHeight / bounds.height || 1,
      )
      if (paths[0].getAttribute('d') === (d ?? null)) return
      for (const path of paths) {
        if (d) path.setAttribute('d', d)
        else path.removeAttribute('d')
      }
      if (!d) {
        arrow.setAttribute('visibility', 'hidden')
        landing.setAttribute('visibility', 'hidden')
        return
      }
      const geometry = paths[0]
      const length = geometry.getTotalLength()
      const tip = geometry.getPointAtLength(length * 0.62)
      const back = geometry.getPointAtLength(length * 0.62 - 4)
      const end = geometry.getPointAtLength(length)
      const angle = (Math.atan2(tip.y - back.y, tip.x - back.x) * 180) / Math.PI
      arrow.setAttribute('visibility', length > 30 ? 'visible' : 'hidden')
      arrow.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${angle})`)
      landing.setAttribute('visibility', 'visible')
      landing.setAttribute('cx', String(end.x))
      landing.setAttribute('cy', String(end.y))
    },
  }
}

// Read IDs as plain text and stay within one host. A streamed slot may arrive
// late or be replaced while playing. Pausing never reconstructs the path.
export function mountCursorStep(
  canvas: HTMLElement,
  step: AgentCursorStep,
  duration: number,
  onFinish: () => void,
) {
  const root = canvas.parentElement!
  const media = window.matchMedia?.(motionQuery)
  const line = step.stage === 'link' ? createCursorConnector() : undefined
  const time = Number.isFinite(duration) ? Math.max(0, duration) : 1600
  let cursor: ReturnType<typeof createAgentCursor> | undefined
  let frame = 0
  let done = false
  let source: HTMLElement | undefined
  let target: HTMLElement | undefined
  const resize = new ResizeObserver(schedule)
  const changes = new MutationObserver(schedule)
  const preference = new MutationObserver(schedule)
  const anchor = (id?: string) => {
    if (!id) return
    for (const node of root.querySelectorAll<HTMLElement>('[data-cursor-anchor]')) {
      if (node.dataset.cursorAnchor === id && node.closest('[data-agent-cursor-host]') === root) return node
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update)
  }
  function finish() {
    if (done) return
    done = true
    onFinish()
  }
  function clearAnchors() {
    for (const node of [source, target]) {
      if (!node) continue
      resize.unobserve(node)
      delete node.dataset.cursorRole
    }
  }
  function update() {
    frame = 0
    const nextSource = anchor(step.source)
    const nextTarget = anchor(step.target)
    if (nextSource !== source || nextTarget !== target) {
      clearAnchors()
      source = nextSource
      target = nextTarget
      if (source) resize.observe(source)
      if (target) resize.observe(target)
    }
    // The studio can tour a page that contains a cursor of its own. Keep
    // inner gestures parked until the outer canvas gives control back.
    if (
      root.closest('[data-assembly-canvas]') ||
      !target?.offsetHeight ||
      (step.source && !source?.offsetHeight) ||
      !canvas.offsetWidth ||
      !canvas.offsetHeight ||
      (line && (!source || source === target))
    ) {
      cursor?.measure({})
      line?.svg.remove()
      if (source) delete source.dataset.cursorRole
      if (target) delete target.dataset.cursorRole
      return
    }
    if (source) source.dataset.cursorRole = 'source'
    target.dataset.cursorRole = 'target'
    if (line && source) {
      if (!line.svg.isConnected) canvas.append(line.svg)
      line.draw(source, target)
    }
    if (!time || reducedMotion(root)) {
      cursor?.dispose()
      cursor = undefined
      if (!canvas.hasAttribute('data-cursor-paused')) finish()
      return
    }
    if (!cursor && !done) {
      const cue = { ...step, source: step.label, target: step.label }
      cursor = createAgentCursor(canvas, cue, time, finish)
    }
    cursor?.measure({
      source: target,
      field: step.stage === 'bind' ? target : undefined,
      origin: source,
      path: line?.path,
    })
  }
  changes.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-cursor-anchor'],
  })
  preference.observe(canvas, { attributes: true, attributeFilter: ['data-cursor-paused'] })
  for (let node: HTMLElement | null = root; node; node = node.parentElement) {
    preference.observe(node, {
      attributes: true,
      attributeFilter: ['data-yuani-motion', 'data-assembly-canvas'],
    })
  }
  resize.observe(canvas)
  media?.addEventListener('change', schedule)
  root.addEventListener('scroll', schedule, true)
  window.addEventListener('resize', schedule)
  schedule()
  return () => {
    changes.disconnect()
    preference.disconnect()
    resize.disconnect()
    media?.removeEventListener('change', schedule)
    root.removeEventListener('scroll', schedule, true)
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
    clearAnchors()
    cursor?.dispose()
    line?.svg.remove()
  }
}
