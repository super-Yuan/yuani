import { smooth, type Point } from './path.ts'
import type { ChartSeries } from './ChartFrame.tsx'

export type Sample = { start: number; end: number; value: number }
export type Band = { x: number; y: number; bottom: number; index: number }

export function compactNumber(value: number) {
  if (!Number.isFinite(value)) return '—'
  const n = Math.abs(value)
  if (!value) return '0'
  if (n < 0.0001 || n >= 1e13) return value.toExponential(2).replace(/\.?0+e\+?/, 'e')
  const unit = n >= 1e8 ? 1e8 : n >= 1e4 ? 1e4 : 1
  return String(Number((value / unit).toPrecision(5))) + (unit === 1e8 ? '亿' : unit === 1e4 ? '万' : '')
}

// Only visible, finite samples enter the domain. Missing observations split the
// paths, and positive / negative stacks grow separately away from zero.
export function bands(
  series: readonly ChartSeries[],
  length: number,
  visible: readonly boolean[],
  stacked: boolean,
  zero: boolean,
  percent = false,
) {
  let magnitude = 0
  const raw = series.map((entry, s) =>
    Array.from({ length }, (_, i) => {
      const v = entry.values[i]
      if (!visible[s] || typeof v !== 'number' || !Number.isFinite(v)) return null
      magnitude = Math.max(magnitude, Math.abs(v))
      return v
    }),
  )
  // Keep sums, tick intervals and interpolated geometry finite at either extreme.
  const scale = !percent && (magnitude >= 1e290 || (magnitude > 0 && magnitude < 1e-280)) ? magnitude : 1
  // Normalize each sign and category independently. Scaling by its own
  // largest observation also keeps the total finite for values near 1e308.
  const shares = percent
    ? Array.from({ length }, (_, i) => {
        const ratio = (sign: number) => {
          const peak = raw.reduce((m, row) => Math.max(m, sign * (row[i] ?? 0)), 0)
          const sum = peak ? raw.reduce((n, row) => n + Math.max(0, sign * (row[i] ?? 0)) / peak, 0) : 0
          return (v: number) => (sum ? (v / peak / sum) * 100 : 0)
        }
        return { positive: ratio(1), negative: ratio(-1) }
      })
    : null
  const positive = Array(length).fill(0),
    negative = Array(length).fill(0)
  let low = zero ? 0 : Infinity,
    high = zero ? 0 : -Infinity
  let empty = true
  const rows = raw.map((values) =>
    values.map((value, i): Sample | null => {
      if (value === null) return null
      empty = false
      const total = value < 0 ? negative : positive
      const start = stacked ? total[i] : 0
      const size = shares
        ? value < 0
          ? shares[i].negative(value)
          : shares[i].positive(value)
        : value / scale
      const end = start + size
      total[i] = end
      low = Math.min(low, end)
      high = Math.max(high, end)
      return { start, end, value }
    }),
  )
  if (percent) {
    low = low < 0 ? -100 : 0
    high = high > 0 || low === 0 ? 100 : 0
  } else if (empty || (low === 0 && high === 0)) {
    low = 0
    high = 1
  }
  if (low === high) {
    const margin = Math.abs(low) * 0.1
    low -= margin
    high += margin
  }
  return { rows, low, high, scale, empty }
}

export function axis(domain: ReturnType<typeof bands>, top: number, bottom: number, percent = false) {
  const { low, high, scale } = domain
  const rough = (high - low) / Math.max(2, Math.min(6, Math.round((bottom - top) / 48)))
  const base = 10 ** Math.floor(Math.log10(rough))
  const step = percent
    ? rough <= 25
      ? 25
      : rough <= 50
        ? 50
        : 100
    : ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n >= rough / base) ?? 10) * base
  const a = Math.floor(low / step),
    b = Math.ceil(high / step)
  const min = a * step,
    max = b * step
  const y = (v: number) => bottom - ((v - min) / (max - min)) * (bottom - top)
  const origin = y(Math.max(min, Math.min(max, 0)))
  const lines = Array.from({ length: b - a + 1 }, (_, i) => {
    const v = (i + a) * step
    const number = Number((scale * v).toPrecision(13))
    return { y: y(v), label: compactNumber(number) + (percent ? '%' : ''), number }
  }).filter((t) => Number.isFinite(t.number))
  // Narrow domains with a large offset may round to the same compact text.
  if (new Set(lines.map((t) => t.label)).size !== lines.length) {
    for (const t of lines) t.label = String(t.number)
  }
  return { lines, y, origin }
}

export function textWidth(label: string) {
  let width = 0
  for (const c of label) width += c.charCodeAt(0) > 255 ? 12 : c === '-' ? 5 : 8
  return width
}
export function shorten(text: string, width: number) {
  if (textWidth(text) <= width) return text
  let out = ''
  for (const c of text) {
    if (textWidth(out + c) + 12 > width) break
    out += c
  }
  return out + '…'
}

export function segments(bands: (Band | null)[]) {
  const runs: Band[][] = []
  let current: Band[] = []
  for (const band of bands) {
    if (!band) current = []
    else {
      if (!current.length) runs.push(current)
      current.push(band)
    }
  }
  return runs
}

export function strokePath(run: Band[], curved: boolean, invert = false) {
  const points = run.map(({ x, y, bottom }): Point => [x, invert ? bottom : y])
  if (invert) points.reverse()
  return curved ? smooth(points) : 'M' + points.join('L')
}

// Round only the end away from the baseline. At a stack joint the two
// rectangles share a straight edge, including below the zero line.
export function column(x: number, width: number, base: number, end: number, radius: number) {
  const r = Math.min(width / 2, Math.abs(base - end) / 2, radius)
  const near = end + Math.sign(base - end) * r
  const right = x + width
  return (
    'M' +
    x +
    ' ' +
    base +
    'V' +
    near +
    'Q' +
    x +
    ' ' +
    end +
    ' ' +
    (x + r) +
    ' ' +
    end +
    'H' +
    (right - r) +
    'Q' +
    right +
    ' ' +
    end +
    ' ' +
    right +
    ' ' +
    near +
    'V' +
    base +
    'Z'
  )
}
