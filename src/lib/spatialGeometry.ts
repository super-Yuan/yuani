import { bound, polar, tau } from './hierarchyGeometry.ts'
import { shorten, textWidth } from './cartesianGeometry.ts'

type Point = [number, number]
const point = (angle: number, radius: number) => polar(angle, radius) as Point

// Interpolate radius along the arc, so equal adjacent measurements form a
// circle. A missing sector breaks the run, including across the 0° seam.
export function radialPath(radii: readonly (number | null)[], start: number, inner: number) {
  const length = radii.length
  const step = tau / Math.max(1, length)
  const samples = Math.max(1, Math.ceil(112 / Math.max(1, length)))
  const gap = radii.indexOf(null)
  const line: string[] = [],
    area: string[] = []
  // Harmonic tangents keep monotonic arcs smooth without overshooting the observed radii.
  const tangent = (i: number) => {
    const p = radii[(i + length - 1) % length],
      v = radii[i],
      q = radii[(i + 1) % length]
    if (p === null || v === null || q === null) return 0
    const left = v - p,
      right = q - v
    return left * right > 0 ? (2 * left * right) / (left + right) : 0
  }
  let run = 0
  for (let j = 0; j < length; j++) {
    const i = (j + gap + 1) % length
    const a = radii[i],
      b = radii[(i + 1) % length]
    if (a === null || b === null) {
      run = 0
      continue
    }
    const theta = start + i * step
    if (!run) {
      line.push('M' + point(theta, a))
      area.push('M' + point(theta, inner) + 'L' + point(theta, a))
    }
    run++
    const from = tangent(i),
      to = tangent((i + 1) % length)
    for (let k = 1; k <= samples; k++) {
      const t = k / samples
      const r = a + (b - a) * t * t * (3 - 2 * t) + t * (1 - t) * ((1 - t) * from - t * to)
      const segment = 'L' + point(theta + step * t, r)
      line.push(segment)
      area.push(segment)
    }
    if (radii[(i + 2) % length] === null || j === length - 1) {
      const count = run * samples
      area.push('L' + point(theta + step, inner))
      if (inner > 0)
        for (let k = 1; k <= count; k++) {
          area.push('L' + point(theta + step - (step * k) / samples, inner))
        }
      area.push('Z')
    }
  }
  return { line: line.join(''), area: area.join('') }
}

export function captions(width: number, height: number) {
  const occupied: { x: number; y: number; half: number }[] = []
  return (s: string, [cx, cy]: Point, limit: number) => {
    const text = shorten(s, Math.min(limit, width - 4))
    const half = textWidth(text) / 2
    const x = bound(cx, half + 1, width - half - 1, 0),
      y = bound(cy, 8, height - 8, 0)
    if (occupied.some((b) => Math.abs(b.x - x) < half + b.half + 3 && Math.abs(b.y - y) < 14)) return null
    occupied.push({ x, y, half })
    return { text, x, y: y + 4 }
  }
}

// Orthographic camera. Positive depth points toward the viewer. Rotating in
// the floor plane changes both the visible sides and the occlusion order.
export function barScene(
  width: number,
  height: number,
  cols: number,
  rows: number,
  yaw: number,
  pitch: number,
  margin: number,
  showValues: boolean,
) {
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw)
  const frontX = sin > 0 ? -1 : 1,
    frontZ = cos > 0 ? 1 : -1
  const slope = Math.sin(pitch),
    vertical = Math.cos(pitch)
  const a = Math.max(1, cols) / 2,
    b = Math.max(1, rows) / 2
  const halfWidth = Math.abs(cos) * a + Math.abs(sin) * b,
    halfDepth = Math.abs(sin) * a + Math.abs(cos) * b
  const top = showValues ? 24 : 15
  const available = Math.max(12, height - top - margin)
  const unit = Math.max(
    0.001,
    Math.min((width / 2 - margin) / halfWidth, (available * 0.57) / (2 * halfDepth * slope)),
  )
  const floorHeight = unit * 2 * halfDepth * slope
  const cameraHeight = Math.min(available - floorHeight, available * 0.81 * vertical)
  const bottom = top + (available + cameraHeight) / 2
  const depth = (x: number, z: number) => -sin * x + cos * z
  const at = (x: number, z: number, v = 0): Point => [
    width / 2 + unit * (x * cos + z * sin),
    bottom + unit * slope * depth(x, z) - v * cameraHeight,
  ]
  const corners = (x: number, z: number, w: number, h: number) => [
    at(x - w, z - w, h),
    at(x + w, z - w, h),
    at(x + w, z + w, h),
    at(x - w, z + w, h),
  ]
  const floor = [at(-a, -b), at(a, -b), at(a, b), at(-a, b)]
  const left = floor.reduce((l, p) => (l[0] < p[0] ? l : p))
  const column = (index: number, v: number, half: number) => {
    const x = (index % cols) + 0.5 - a,
      z = Math.floor(index / cols) + 0.5 - b
    const upper = corners(x, z, half, v),
      lower = corners(x, z, half, 0)
    const side = (u: number, w: number) => [lower[u], lower[w], upper[w], upper[u]].join(' ')
    return {
      index,
      depth: depth(x, z),
      top: upper.join(' '),
      floor: lower.join(' '),
      center: at(x, z, v),
      foot: at(x, z),
      guide: [at(x, b * frontZ), at(x, z), at(a * frontX, z)].join(' '),
      xFace: frontX === 1 ? side(1, 2) : side(3, 0),
      zFace: frontZ === 1 ? side(2, 3) : side(0, 1),
    }
  }
  function wall(v: number) {
    return [
      at(frontX * a, -frontZ * b, v),
      at(-frontX * a, -frontZ * b, v),
      at(-frontX * a, frontZ * b, v),
    ].join(' ')
  }
  function label(i: number, row: boolean): Point {
    const [x, y] = row ? at(a * frontX, i + 0.5 - b) : at(i + 0.5 - a, b * frontZ)
    const dx = row ? frontX * cos : frontZ * sin
    return [x + dx * 17, y + Math.abs(row ? sin : cos) * 14 + 3]
  }
  return { floor: floor.join(' '), column, wall, label, at, a, b, unit, left, cameraHeight, sin, cos }
}
