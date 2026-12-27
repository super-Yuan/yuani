import { axis, bands, shorten, textWidth } from './cartesianGeometry.ts'

export type Candle = {
  label: string
  open: number
  high: number
  low: number
  close: number
  volume?: number
}
export type BoxSample = { label: string; values: readonly number[]; color?: string }

// Linear quantiles at fractional rank (n - 1) * p. Keep the original sample order intact.
export function summarize(values: readonly number[], whiskers: 'range' | 'iqr') {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  const n = sorted.length
  if (!n) return null
  const quantile = (p: number) => {
    const at = (n - 1) * p,
      i = Math.floor(at),
      t = at - i
    return t ? sorted[i] * (1 - t) + sorted[i + 1] * t : sorted[i]
  }
  const q1 = quantile(0.25),
    q3 = quantile(0.75),
    median = quantile(0.5)
  const fence = (q3 - q1) * 1.5
  let a = 0,
    b = n - 1
  if (whiskers === 'iqr') {
    while (a < b && sorted[a] < q1 - fence) a++
    while (b > a && sorted[b] > q3 + fence) b--
  }
  const scale = Math.max(Math.abs(sorted[0]), Math.abs(sorted[n - 1])) || 1
  const mean = (sorted.reduce((sum, value) => sum + value / scale, 0) / n) * scale
  return {
    low: sorted[a],
    high: sorted[b],
    q1,
    q3,
    median,
    mean,
    outliers: [...sorted.slice(0, a), ...sorted.slice(b + 1)],
  }
}

export function validCandle({ open, close, high, low }: Candle) {
  return (
    [open, close, high, low].every(Number.isFinite) &&
    low <= Math.min(open, close) &&
    high >= Math.max(open, close)
  )
}

// A missing or inconsistent observation breaks the average. Wait for an entire
// new run instead of bridging the gap with an earlier closing value.
export function averages(data: readonly (Candle | null)[], period: number) {
  if (!Number.isInteger(period) || period < 2 || period > data.length) return []
  const scale = data.reduce((max, item) => Math.max(max, Math.abs(item?.close ?? 0)), 0) || 1
  let sum = 0,
    run = 0
  return data.map((item, i) => {
    if (!item) {
      sum = run = 0
      return null
    }
    if (run >= period) sum -= data[i - period]!.close / scale
    sum += item.close / scale
    run++
    return run >= period ? Math.max(-1, Math.min(1, sum / period)) * scale : null
  })
}

export function rangeAxes(
  width: number,
  height: number,
  labels: string[],
  extrema: number[],
  volume: boolean,
) {
  const top = 12
  const floor = height - 27
  const volumeHeight = volume ? Math.round(height * 0.18) : 0
  const bottom = floor - (volume ? volumeHeight + 14 : 0)
  const domain = bands([{ name: '', values: extrema }], extrema.length, [true], false, false)
  const vertical = axis(domain, top, bottom)
  const left = Math.min(
    width * 0.33,
    Math.max(volume ? 29 : 20, ...vertical.lines.map((t) => textWidth(t.label) + 8)),
  )
  const right = Math.max(left + 1, width - 5)
  const slot = (right - left) / Math.max(labels.length, 1)
  const x = (i: number) => left + (i + 0.5) * slot
  const y = (v: number) => vertical.y(v / domain.scale)

  // Leave space between ticks and preserve the first and last category on narrow screens.
  const longest = labels.reduce((size, s) => Math.max(size, Math.min(92, textWidth(s))), 20)
  const spacing = longest + 10
  const stride = Math.max(1, Math.ceil(spacing / slot))
  const maxTicks = Math.max(2, 1 + Math.floor((labels.length - 1) / stride))
  const count = Math.min(labels.length, maxTicks)
  const labelWidth = (right - left) / Math.max(count, 1) - 6
  const ticks = Array.from({ length: count }, (_, k) => {
    const i = count === 1 ? 0 : Math.round((k * (labels.length - 1)) / (count - 1))
    const label = shorten(labels[i], labelWidth)
    const half = textWidth(label) / 2
    return { i, label, x: Math.max(left + half, Math.min(right - half, x(i))) }
  })
  return { top, bottom, floor, volumeHeight, left, right, x, y, slot, ticks, lines: vertical.lines }
}
