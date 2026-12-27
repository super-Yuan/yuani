import { summarize, type BoxSample } from './rangeGeometry.ts'

// Sample Gaussian kernels on a common numeric scale to keep the ratio of
// densities meaningful in area mode, even with extremely large observations.
export const densitySteps = 96

// When a kernel is narrower than a single SVG sampling interval, evaluating
// only the grid nodes can miss it entirely. Integrate around each observation
// and distribute that mass to the adjacent nodes instead.
function narrowDensity(values: number[], low: number, step: number, h: number) {
  const line = Array<number>(densitySteps + 1).fill(0)
  const kernel = Array.from({ length: 33 }, (_, i) => Math.exp(-0.5 * ((i - 16) / 4) ** 2))
  const unit = 1 / (values.length * step * kernel.reduce((s, weight) => s + weight, 0))
  for (const v of values) {
    for (let i = 0; i < kernel.length; i++) {
      const at = (v - low + ((i - 16) * h) / 4) / step
      if (at < 0 || at >= densitySteps) continue
      const left = Math.floor(at)
      const part = at - left
      const mass = unit * kernel[i]
      line[left] += mass * (1 - part)
      line[left + 1] += mass * part
    }
  }
  return line
}
export function distributions(data: readonly BoxSample[], bandwidth?: number) {
  const clean = data.map((d) => d.values.filter(Number.isFinite))
  const magnitude = clean.reduce((max, row) => row.reduce((m, v) => Math.max(m, Math.abs(v)), max), 0) || 1
  const lower = clean.reduce((low, row) => row.reduce((a, v) => Math.min(a, v / magnitude), low), Infinity)
  const upper = clean.reduce((high, row) => row.reduce((a, v) => Math.max(a, v / magnitude), high), -Infinity)
  const constantWidth = (upper - lower || 1) * 0.044
  const manual =
    bandwidth !== undefined && Number.isFinite(bandwidth) && bandwidth > 0 ? bandwidth / magnitude : undefined
  const raw = (value: number) => Math.max(-Number.MAX_VALUE, Math.min(Number.MAX_VALUE, value * magnitude))
  return clean.map((row) => {
    const stats = summarize(row, 'range')
    if (!stats) return null
    const values = row.map((v) => v / magnitude)
    const n = values.length
    const mean = stats.mean / magnitude
    const sd = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, n - 1))
    const iqr = stats.q3 / magnitude - stats.q1 / magnitude
    // Silverman's robust bandwidth. Flat and single-observation groups keep a
    // narrow, visible bell rather than dividing by a zero standard deviation.
    const auto = sd > 0 ? 0.9 * Math.min(sd, iqr > 0 ? iqr / 1.34 : sd) * n ** -0.2 : constantWidth
    const h = Math.max(Number.EPSILON * 8, Math.min(1e8, manual ?? auto))
    const padding = Math.max(3 * h, (stats.high / magnitude - stats.low / magnitude) / (densitySteps - 2))
    const low = stats.low / magnitude - padding,
      high = stats.high / magnitude + padding
    const interval = (high - low) / densitySteps
    const density =
      h < interval * 0.7
        ? narrowDensity(values, low, interval, h)
        : Array.from({ length: densitySteps + 1 }, (_, i) => {
            const at = low + ((high - low) * i) / densitySteps
            const mass = values.reduce((s, v) => s + Math.exp(-0.5 * ((at - v) / h) ** 2), 0)
            return mass / (n * h * Math.sqrt(2 * Math.PI))
          })
    const peak = Math.max(...density)
    // Dots are a deterministic subset for large datasets. The estimate and
    // quartiles always use every finite observation.
    const dots = Array.from({ length: Math.min(160, n) }, (_, i) => {
      const j = Math.floor((i * n) / Math.min(160, n))
      const step = ((values[j] - low) / (high - low)) * densitySteps
      return { value: row[j], step, offset: (((i * 0.61803398875 + 0.5) % 1) - 0.5) * 1.64 }
    })
    return { stats, n, bandwidth: raw(h), low: raw(low), high: raw(high), density, peak, dots }
  })
}

export function heatColor(colors: readonly string[], ratio: number) {
  const p = Math.max(0, Math.min(1, ratio)) * (colors.length - 1)
  const k = Math.min(colors.length - 2, Math.floor(p)),
    fraction = p - k
  const a = colors[k],
    b = colors[k + 1]
  const fill = 'color-mix(in srgb,' + a + ',' + b + ' ' + (fraction * 100).toFixed(2) + '%)'
  if (![a, b].every((s) => /^#[\da-f]{6}$/i.test(s))) return { fill, ink: '#102035', outline: true }
  const channel = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16)
  const brightness = [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = (channel(a, i) * (1 - fraction) + channel(b, i) * fraction) / 255
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0)
  return { fill, ink: brightness > 0.18 ? '#061329' : '#fff', outline: false }
}
