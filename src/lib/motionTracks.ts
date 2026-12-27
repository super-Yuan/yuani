import { bounded, motionFrames, motionTiming, type MotionOptions, type MotionTrack } from './motionFrames.ts'
import { motionChildren } from './motionLayout.ts'

const commands: Record<string, number> = {
  M: 2,
  H: 1,
  V: 1,
  L: 2,
  Q: 4,
  T: 2,
  C: 6,
  S: 4,
  A: 7,
  Z: 0,
}

// Only accept bounded SVG geometry. Never turn an input string into CSS, a
// selector, inline markup, or a URL, even when a plan came from another app.
export function validPath(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 4096 || !/^\s*[Mm]/.test(value)) return false
  const parts = value.match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[^,\s]/gi)
  if (!parts || parts.length > 768) return false
  let i = 0
  while (i < parts.length) {
    const command = parts[i++].toUpperCase()
    if (!Object.hasOwn(commands, command)) return false
    const count = commands[command]
    if (!count) continue
    const start = i
    while (i < parts.length && Number.isFinite(Number(parts[i]))) {
      if (Math.abs(Number(parts[i])) > 16384) return false
      if (command === 'A' && [3, 4].includes((i - start) % 7) && !/^[01]$/.test(parts[i])) return false
      i++
    }
    if (i === start || (i - start) % count !== 0) return false
  }
  return true
}

function trajectory(path: string, rotate: boolean) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  svg.setAttribute('d', path)
  const length = svg.getTotalLength()
  if (!(length > 0 && length <= 64000)) return []
  const count = Math.min(240, Math.max(32, Math.ceil(length / 3)))
  let previous = 0
  return Array.from({ length: count + 1 }, (_, i) => {
    const at = (i * length) / count
    const { x, y } = svg.getPointAtLength(at)
    const frame: Keyframe = {
      offset: i / count,
      translate: x + 'px ' + y + 'px',
    }
    if (rotate) {
      const a = svg.getPointAtLength(Math.max(0, at - 0.25))
      const b = svg.getPointAtLength(Math.min(length, at + 0.25))
      const degrees = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      previous = degrees + 360 * Math.round((previous - degrees) / 360)
      frame.rotate = previous + 'deg'
    }
    return frame
  })
}

export function trackFrames(options: MotionOptions) {
  const base = motionFrames(options)
  if (!validPath(options.path)) return base
  const points = trajectory(options.path, !!options.rotateAlongPath)
  if (!points.length) return base
  if (options.frames?.length) {
    // Individual translate/rotate coexist with the custom transform. Normalize
    // any implicit offsets before merging the two independent keyframe sets.
    let start = 0
    const extras = base.keyframes
    for (let i = 1; i < extras.length; i++) {
      const end = extras[i].offset
      if (end == null) continue
      const from = extras[start].offset ?? 0
      for (let j = start + 1; j < i; j++) extras[j].offset = from + ((end - from) * (j - start)) / (i - start)
      start = i
    }
    points.push(...extras)
    points.sort((a, b) => Number(a.offset) - Number(b.offset))
  }
  return { keyframes: points, holdEnd: true }
}

export function planTracks(options: MotionOptions, count: number) {
  const targets = new Set<number>()
  const tracks: {
    at: number
    options: MotionTrack
    timing: ReturnType<typeof motionTiming>
  }[] = []
  let end = 0
  if (Array.isArray(options.timeline)) {
    for (const track of options.timeline.slice(0, 64) as MotionTrack[]) {
      if (
        !track ||
        !Number.isInteger(track.target) ||
        track.target < 0 ||
        track.target >= count ||
        targets.has(track.target)
      )
        continue
      targets.add(track.target)
      const at = bounded(track.at, 0, 60000, end)
      const timing = motionTiming({
        duration: track.duration ?? options.duration,
        easing: track.easing ?? options.easing,
        spring: track.spring ?? (track.easing ? undefined : options.spring),
      })
      end = Math.max(end, at + timing.duration)
      tracks.push({ at, options: track, timing })
    }
  }
  return { tracks, end }
}

export function groupClips(root: HTMLElement, options: MotionOptions) {
  const timing = motionTiming(options)
  if (options.timeline) {
    const nodes = motionChildren(root)
    const { tracks } = planTracks(options, nodes.length)
    return tracks.map(({ at, options: track, timing }) => ({
      target: nodes[track.target],
      at,
      timing,
      ...trackFrames(track),
    }))
  }
  const targets = options.stagger != null ? motionChildren(root) : [root]
  const frames = trackFrames(options)
  const gap = Math.min(timing.stagger, 5000 / Math.max(1, targets.length - 1))
  return targets.map((target, i) => ({
    target,
    at: i * gap,
    timing,
    ...frames,
  }))
}
