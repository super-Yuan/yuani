import { shorten, textWidth } from './cartesianGeometry.ts'

export type HistogramBin = {
  low: number
  high: number
  count: number
  /** Percentage of all included samples, in [0, 100]. */
  percent: number
  /** Probability per unit of horizontal range. */
  density: number
}

export type BinSettings = { bins?: number; min?: number; max?: number }

// Use Sturges' rule when the caller doesn't choose a bin count. Bin boundaries
// are shared by rendering, pointer selection, and programmatic summaries.
export function histogramBins(data: readonly number[], { bins, min, max }: BinSettings = {}): HistogramBin[] {
  if (
    (min !== undefined && !Number.isFinite(min)) ||
    (max !== undefined && !Number.isFinite(max)) ||
    (min !== undefined && max !== undefined && max <= min)
  )
    return []
  const samples = data.filter((n) => Number.isFinite(n) && n >= (min ?? -Infinity) && n <= (max ?? Infinity))
  if (!samples.length) return []
  let lo = min ?? samples.reduce((m, n) => Math.min(m, n), Infinity)
  let hi = max ?? samples.reduce((m, n) => Math.max(m, n), -Infinity)
  const single = lo === hi
  if (single) {
    const delta = Math.abs(lo) * 0.05 || 0.5
    if (min === undefined) lo = Math.max(-Number.MAX_VALUE, lo - delta)
    if (max === undefined) hi = Math.min(Number.MAX_VALUE, hi + delta)
    if (lo >= hi) return []
  }
  const count = Number.isFinite(bins)
    ? Math.min(60, Math.max(1, Math.round(bins!)))
    : single
      ? 1
      : Math.min(60, 1 + Math.ceil(Math.log2(samples.length)))
  const edges = [lo]
  const span = hi - lo
  for (let i = 1; i < count; i++) {
    const f = i / count
    const raw = Number.isFinite(span) ? lo + span * f : lo * (1 - f) + hi * f
    // Remove tiny decimal arithmetic noise (e.g. 0.1 + 0.2) without collapsing
    // fine differences between large, nearly equal numbers.
    const rounded = Number(raw.toPrecision(14))
    const n = Number.isFinite(rounded) && Math.abs(rounded - raw) < (span / count) * 1e-10 ? rounded : raw
    if (n > edges[edges.length - 1] && n < hi) edges.push(n)
  }
  edges.push(hi)
  const counts = Array<number>(edges.length - 1).fill(0)
  for (const n of samples) {
    let start = 0,
      end = counts.length
    while (end - start > 1) {
      const mid = Math.floor((start + end) / 2)
      if (n < edges[mid]) end = mid
      else start = mid
    }
    // Half-open intervals except for the final inclusive upper bound.
    counts[start]++
  }
  return counts.map((count, i) => {
    const low = edges[i],
      high = edges[i + 1],
      p = count / samples.length
    const width = high - low
    const density = Number.isFinite(width) ? p / width : p / 2 / (high / 2 - low / 2)
    return { low, high, count, percent: p * 100, density: Math.min(Number.MAX_VALUE, density) }
  })
}

type Bubble = { x: number; y: number; r: number; disabled: boolean; label: string }
type Box = { cx: number; cy: number; half: number }
function overlaps(box: Box, point: Bubble) {
  const dx = Math.max(0, Math.abs(box.cx - point.x) - box.half),
    dy = Math.max(0, Math.abs(box.cy - point.y) - 8)
  return dx * dx + dy * dy < (point.r + 2) ** 2
}

// Prefer an unobstructed position beside each point, prioritising the active
// one. Dense plots omit crowded labels; the tooltip retains the full text.
export function bubbleLabels(
  points: Bubble[],
  order: number[],
  active: number | null,
  left: number,
  width: number,
  height: number,
) {
  const placed: (Box & { text: string; i: number })[] = []
  // Bound collision work for large data sets. The active item is first.
  for (const i of order.slice(0, 100)) {
    const { x, y, r, disabled, label } = points[i]
    if (disabled || !r || !label) continue
    const text = shorten(label, Math.min(104, (width - left) * 0.45))
    const half = textWidth(text) / 2
    const positions = [
      [x, y - r - 11],
      [x, y + r + 11],
      [x + r + half + 5, y],
      [x - r - half - 5, y],
    ]
    if (2 * half + 7 < r * 2 && r > 12) positions.unshift([x, y])
    for (const [cx, cy] of positions) {
      if (cx - half < left || cx + half > width || cy < 26 || cy > height - 27) continue
      if (placed.some((p) => Math.abs(p.cy - cy) < 17 && Math.abs(p.cx - cx) < half + p.half + 5)) continue
      if (points.some((p, j) => i !== j && !p.disabled && overlaps({ cx, cy, half }, p)) && active !== i)
        continue
      placed.push({ i, cx, cy, text, half })
      break
    }
  }
  return placed
}
