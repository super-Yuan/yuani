import { polar, tau } from './hierarchyGeometry.ts'
import { bounded, type Network } from './networkGeometry.ts'

// Every flow contributes two equal slots. Place destinations in reverse angular
// order around each node so neighboring ribbons spread apart without twisting.
export function chordLayout(model: Network, visible: readonly boolean[], gap: number, angle: number) {
  const { points, edges } = model
  const largest = edges.reduce((m, e) => (visible[e.a] ? Math.max(e.value, m) : m), 0)
  const weights = edges.map((e) => (visible[e.a] ? e.value / (largest || 1) : 0))
  const sum = weights.reduce((s, n) => s + n, 0)
  const arcs = points.map((p) => {
    const slots = [...p.to, ...p.from]
    const other = (i: number) => (edges[i].a === p.i ? edges[i].b : edges[i].a)
    const distance = (i: number) => (other(i) - p.i + points.length) % points.length
    slots.sort((a, b) => distance(b) - distance(a) || (p.i < other(a) ? a - b : b - a))
    const input = p.from.reduce((s, i) => s + (visible[edges[i].a] ? edges[i].value : 0), 0)
    const output = visible[p.i] ? p.output : 0
    return { slots, input, output, disabled: !input && !output }
  })
  const count = arcs.filter((a) => !a.disabled).length
  const pad = Math.min((bounded(gap, 4, 0, 90) * tau) / 360, Math.PI / Math.max(1, count))
  const unit = (tau - count * pad) / (2 * (sum || 1))
  let cursor = ((Number.isFinite(angle) ? angle % 360 : 0) * tau) / 360
  const ends = Array<number>(4 * edges.length).fill(0)
  const sections = arcs.flatMap(({ slots, disabled }, n) => {
    if (!disabled) cursor += pad / 2
    const start = cursor
    for (const i of slots) {
      const slot = i * 4 + (edges[i].a === n ? 0 : 2)
      ends[slot] = cursor
      cursor += weights[i] * unit
      ends[slot + 1] = cursor
    }
    const end = cursor
    if (!disabled) cursor += pad / 2
    return [start, end]
  })
  return { arcs, sections, ends }
}

export function chordRibbon(
  source: number,
  fromEnd: number,
  target: number,
  toEnd: number,
  r: number,
  directed: boolean,
) {
  const base = directed ? r - Math.min(8, r * 0.19) : r
  const arc = (radius: number, to: number) => 'A' + radius + ',' + radius + ' 0 0 1 ' + polar(to, radius)
  const tip = directed ? 'L' + polar((target + toEnd) / 2, r) + 'L' + polar(toEnd, base) : arc(r, toEnd)
  const path =
    'M' +
    polar(source, r) +
    arc(r, fromEnd) +
    'Q0 0 ' +
    polar(target, base) +
    tip +
    'Q0 0 ' +
    polar(source, r) +
    'Z'
  const from = polar((source + fromEnd) / 2, r),
    to = polar((target + toEnd) / 2, r)
  return { path, from, to }
}

export function positive(v: number | null | undefined) {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0
}

// Scale before summing so even very large inputs keep a finite geometry.
export function streamLayout(
  values: number[][],
  length: number,
  visible: readonly boolean[],
  center: boolean,
  percent: boolean,
) {
  const totals = Array<number>(length).fill(0)
  const maximum = values.reduce(
    (max, row, i) => (visible[i] ? row.reduce((m, v) => Math.max(m, v), max) : max),
    0,
  )
  const scaled = values.map((row, i) =>
    row.map((v, j) => {
      const n = visible[i] ? v / (maximum || 1) : 0
      totals[j] += n
      return n
    }),
  )
  const peak = totals.reduce((m, n) => Math.max(m, n), 0)
  const divisors = totals.map((t) => (percent ? t : peak) || 1)
  const offset = totals.map((total, j) => (center ? -total / (2 * divisors[j]) : 0.5 - total / divisors[j]))
  const rows = scaled.map((row) =>
    row.flatMap((n, j) => {
      const top = offset[j]
      offset[j] += n / divisors[j]
      return [top, offset[j]]
    }),
  )
  return { rows, maximum, totals, scaled }
}

// Each boundary shares the same horizontal easing, so stacked areas cannot
// cross even when a stream disappears or a slice narrows to a sliver.
export function streamPath(row: number[], x: number[], smooth: boolean) {
  const last = x.length - 1
  let path = 'M' + x[0] + ' ' + row[0]
  for (const direction of [1, -1]) {
    const down = direction < 0
    const start = down ? last : 0
    const y = (i: number) => row[2 * i + Number(down)]
    if (down) path += 'L' + x[last] + ' ' + y(last)
    for (let i = start + direction; i >= 0 && i <= last; i += direction) {
      const a = i - direction
      const delta = (x[i] - x[a]) * 0.42
      path +=
        (smooth ? 'C' + (x[a] + delta) + ' ' + y(a) + ' ' + (x[i] - delta) + ' ' + y(i) + ' ' : 'L') +
        x[i] +
        ' ' +
        y(i)
    }
  }
  return path + 'Z'
}
