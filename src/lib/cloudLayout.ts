import { bound } from './hierarchyGeometry.ts'
import { shorten } from './cartesianGeometry.ts'
import type { ChartDatum } from './ChartFrame.tsx'

type Box = {
  i: number
  x: number
  y: number
  width: number
  height: number
  size: number
  caption: string
  vertical: boolean
}
type CloudOptions = {
  width: number
  height: number
  minFont: number
  maxFont: number
  padding: number
  shape: 'ellipse' | 'rect'
  rotation: 'mixed' | 'none'
  seed: number
  maxWords: number
}

function units(word: string) {
  return Array.from(word).reduce(
    (sum, c) =>
      sum +
      (/\s/u.test(c)
        ? 0.33
        : /[il!.,'|]/.test(c)
          ? 0.31
          : /[MW]/.test(c)
            ? 0.94
            : c.charCodeAt(0) < 256
              ? 0.62
              : 1),
    0,
  )
}

// Pack on a deterministic spiral without relying on canvas or browser font metrics.
// The SVG renderer uses these same advances, including after a webfont finishes loading.
export function cloudLayout(data: readonly ChartDatum[], opts: CloudOptions) {
  const { width, height, shape, rotation } = opts
  const min = bound(opts.minFont, 9, 44, 13)
  const max = bound(opts.maxFont, min, 112, Math.max(min, 43))
  const gap = bound(opts.padding, 0, 24, 5)
  const limit = Math.floor(bound(opts.maxWords, 1, 120, 60))
  const seed = Math.floor(bound(opts.seed, -1e6, 1e6, 0))
  const sorted = data
    .flatMap(({ label, value }, i) =>
      label.trim() && Number.isFinite(value) && value > 0 ? [{ label: label.trim(), value, i }] : [],
    )
    .sort((a, b) => b.value - a.value)
  const count = sorted.length
  const words = sorted.slice(0, limit)
  const boxes: Box[] = []
  const cx = width / 2,
    cy = height / 2
  const rx = Math.max(1, cx - 3),
    ry = Math.max(1, cy - 3)
  const placed = new Map<number, Box>()
  if (!words.length) return { placed, count }
  const capacity = words.reduce(
    (s, d) => s + Math.min(13, units(d.label)) * (0.1 + (0.9 * d.value) / words[0].value),
    0,
  )
  // Leave room for a visible size difference even if only a subset can fit.
  const top = Math.min(max, Math.max(min * 1.6, Math.sqrt((width * height * 0.55) / capacity)))
  for (const [rank, { label, value, i }] of words.entries()) {
    const ratio = Math.sqrt(value / words[0].value)
    const vertical = rotation === 'mixed' && rank > 0 && Math.abs((rank * 7 + seed) % 5) === 1
    const extent = (vertical ? height : width) * (shape === 'ellipse' ? 0.84 : 0.95)
    const caption = shorten(label, Math.max(14, Math.min(170, (extent * 12) / min)))
    const advance = units(caption)
    const size = Math.min(extent / advance, Math.max(min, min + (top - min) * ratio))
    const phase = rank * 2.39996 + seed * 0.913
    const tries = rank < 4 ? 560 : 390
    let box: Box | undefined
    for (let pass = 0; pass < 3 && !box; pass++) {
      const font = Math.min(size, Math.max(min, size * (1 - pass * 0.15)))
      if (pass > 0 && size <= min) break
      const w = (vertical ? 1.14 : advance) * font,
        h = (vertical ? advance : 1.14) * font
      const hw = w / 2,
        hh = h / 2
      for (let j = 0; j < tries; j++) {
        const angle = phase + j * 0.39
        const distance = Math.sqrt(j / tries) * (shape === 'ellipse' ? 1 : 1.22)
        const x = rx * Math.cos(angle) * distance,
          y = ry * Math.sin(angle) * distance
        const edgeX = (Math.abs(x) + hw) / rx,
          edgeY = (Math.abs(y) + hh) / ry
        if (edgeX > 1 || edgeY > 1 || (shape === 'ellipse' && edgeX * edgeX + edgeY * edgeY > 1)) continue
        let blocked = false
        for (const b of boxes) {
          if (Math.abs(x - b.x) < hw + b.width / 2 + gap && Math.abs(y - b.y) < hh + b.height / 2 + gap) {
            blocked = true
            break
          }
        }
        if (!blocked) {
          box = { i, x, y, width: w, height: h, size: font, caption, vertical }
          break
        }
      }
    }
    if (box) boxes.push(box)
  }
  for (const b of boxes) placed.set(b.i, { ...b, x: b.x + cx, y: b.y + cy })
  return { placed, count }
}
