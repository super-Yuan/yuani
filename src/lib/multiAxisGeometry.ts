import { axis, bands, compactNumber, textWidth } from './cartesianGeometry.ts'
import type { ChartSeries } from './ChartFrame.tsx'

export function dualScale(series: ChartSeries, n: number, zero: boolean, height: number, width: number) {
  const domain = bands([series], n, [true], false, zero)
  const scale = axis(domain, 36, height - 27)
  const margin = Math.min(width * 0.24, Math.max(10, ...scale.lines.map((t) => textWidth(t.label))) + 9)
  const values = domain.rows[0].map((v) => v?.value ?? null)
  return {
    values,
    margin,
    empty: domain.empty,
    lines: scale.lines,
    origin: scale.origin,
    ticks: values.map((value) => (value === null ? 0 : scale.y(value / domain.scale) - scale.origin)),
  }
}

export type ParallelAxis = { label: string; unit?: string; min?: number; max?: number; invert?: boolean }
export type ParallelRecord = { label: string; values: readonly number[]; color?: string; group?: string }

export function parallelScale(spec: ParallelAxis, values: number[], levels: number) {
  // Resolve the extent from all valid rows, even if filtered by the legend.
  // This keeps a given value in the same place when hiding comparison rows.
  const fixedLow = Number.isFinite(spec.min),
    fixedHigh = Number.isFinite(spec.max)
  let lo = values.reduce((a, b) => Math.min(a, b), Infinity)
  let hi = values.reduce((a, b) => Math.max(a, b), -Infinity)
  if (fixedLow) lo = spec.min!
  if (fixedHigh) hi = spec.max!
  if (!values.length) {
    lo = 0
    hi = 1
  }
  if (lo >= hi) {
    const pivot = fixedHigh ? hi : lo
    const margin = Math.abs(pivot) * 0.1 || 1
    if (!fixedLow) lo = Number.isFinite(pivot - margin) ? pivot - margin : pivot
    if (!fixedHigh) hi = Number.isFinite(pivot + margin) ? pivot + margin : pivot
  }
  const bottom = spec.invert ? hi : lo,
    top = spec.invert ? lo : hi
  const span = top - bottom
  function project(value: number) {
    if (!span) return 0.5
    const t = Number.isFinite(span)
      ? (value - bottom) / span
      : (value / 2 - bottom / 2) / (top / 2 - bottom / 2)
    return Math.max(0, Math.min(1, t))
  }
  const step = Math.abs(span) / levels
  const precision = Math.min(12, Math.max(1, 1 - Math.floor(Math.log10(step))))
  const ticks = Array.from({ length: levels + 1 }, (_, i) => {
    const fraction = i / levels
    const value = top * fraction + bottom * (1 - fraction)
    const round = i > 0 && i < levels && step > 1e-10 && step < 1e12
    return compactNumber(round ? Number(value.toFixed(precision)) : value)
  })
  return { project, ticks }
}

export type Vertex = { x: number; y: number }
export function nearestLine(rows: { points: Vertex[]; disabled: boolean }[], px: number, py: number) {
  let best = 18 * 18,
    hit: number | null = null
  rows.forEach(({ points, disabled }, i) => {
    if (disabled) return
    for (let k = 1; k < points.length; k++) {
      const p = points[k - 1],
        q = points[k]
      if (px < p.x - 18 || px > q.x + 18) continue
      const dx = q.x - p.x,
        dy = q.y - p.y
      const u = Math.max(0, Math.min(1, ((px - p.x) * dx + (py - p.y) * dy) / (dx * dx + dy * dy || 1)))
      const d = (px - p.x - dx * u) ** 2 + (py - p.y - dy * u) ** 2
      if (d <= best) {
        best = d
        hit = i
      }
    }
  })
  return hit
}
