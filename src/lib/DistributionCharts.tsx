import { useId, useMemo } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartLegend,
  useChartSize,
  useChartTween,
  type ChartOptions,
} from './ChartFrame.tsx'
import { axis, bands, compactNumber, column, shorten, textWidth } from './cartesianGeometry.ts'
import { histogramBins, bubbleLabels, type BinSettings } from './distributionGeometry.ts'

export { histogramBins, type HistogramBin } from './distributionGeometry.ts'
export type BubblePoint = {
  label: string
  x: number
  y: number
  size: number
  group?: string
  color?: string
}
export type BubbleChartProps = ChartOptions & {
  data: readonly BubblePoint[]
  xLabel?: string
  yLabel?: string
  sizeLabel?: string
  xUnit?: string
  sizeUnit?: string
  maxRadius?: number
  showLabels?: boolean
  sizeLegend?: boolean
  grid?: boolean
  zeroBaseline?: boolean
}
export type HistogramProps = Omit<ChartOptions, 'legend'> &
  BinSettings & {
    data: readonly number[]
    mode?: 'count' | 'percent' | 'density'
    showValues?: boolean
    grid?: boolean
    gap?: number
    color?: string
  }

function ticksFor(count: number, available: number, desired: number) {
  if (count <= 1) return count ? [0] : []
  // Never round two adjacent ticks closer together than one label.
  const last = count - 1
  const stride = Math.max(1, Math.ceil((desired * last) / available))
  const steps = Math.max(1, Math.floor(last / stride))
  return Array.from({ length: steps + 1 }, (_, i) => Math.round((i * last) / steps))
}
function scaleFor(values: (number | null)[], zero: boolean) {
  return bands([{ name: '', values }], values.length, [true], false, zero)
}
function heading(name: string, unit = '') {
  return name + (unit ? ' · ' + unit.trim() : '')
}

export function BubbleChart({
  data,
  xLabel = 'X',
  yLabel = 'Y',
  sizeLabel = '规模',
  xUnit = '',
  sizeUnit = '',
  maxRadius = 26,
  showLabels = true,
  sizeLegend = true,
  grid = true,
  zeroBaseline = false,
  ...options
}: BubbleChartProps) {
  const { ref, width, height } = useChartSize(options.height)
  const id = useId()
  const groups = new Map<string, number>()
  const legendItems: { name: string; color: string; disabled: boolean }[] = []
  let max = 0,
    min = Infinity
  const dots = data.map((p) => {
    const group = p.group || '其他'
    if (!groups.has(group)) {
      groups.set(group, groups.size)
      legendItems.push({ name: group, color: p.color ?? chartColor(legendItems.length), disabled: true })
    }
    const g = groups.get(group)!
    const valid = Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.size) && p.size > 0
    if (valid) {
      min = Math.min(min, p.size)
      max = Math.max(max, p.size)
      legendItems[g].disabled = false
    }
    return { ...p, valid, g, color: p.color ?? legendItems[g].color }
  })
  const { visible, legend } = useChartLegend(
    legendItems,
    options.legend !== false && data.some((p) => !!p.group),
  )
  // Keep the area and both axes stable while toggling groups. A circle four
  // times the area must have twice the radius, even after filtering.
  const radius = Math.min(
    width * 0.085,
    (height - 42) * 0.185,
    Number.isFinite(maxRadius) ? Math.max(4, maxRadius) : 26,
  )
  const pad = radius + 5,
    top = 20 + pad,
    bottom = height - 22 - pad
  const dy = scaleFor(
    dots.map((p) => (p.valid ? p.y : null)),
    zeroBaseline,
  )
  const dx = scaleFor(
    dots.map((p) => (p.valid ? p.x : null)),
    zeroBaseline,
  )
  const vertical = axis(dy, top, bottom)
  const gutter = Math.min(width * 0.25, Math.max(14, ...vertical.lines.map((t) => textWidth(t.label))) + 8)
  const left = gutter + pad,
    right = Math.max(left + 1, width - pad),
    span = right - left
  const horizontal = axis(dx, 0, span * 0.72)
  const ticks =
    horizontal.lines.some((t) => !Number.isInteger(t.number)) &&
    dots.every((p) => !p.valid || Number.isInteger(p.x)) &&
    dx.high - dx.low >= 1 &&
    dx.high - dx.low <= 60 &&
    Number.isInteger(dx.low)
      ? ticksFor(dx.high - dx.low + 1, span, 48).map((i) => ({
          number: dx.low + i,
          label: compactNumber(dx.low + i),
          y: horizontal.y(dx.low + i),
        }))
      : horizontal.lines
  const step = Math.max(35, ...ticks.map((t) => textWidth(t.label) + 11))
  const indices = ticksFor(ticks.length, span, step)
  const centerX = left + span / 2,
    centerY = (top + bottom) / 2
  const coords = dots.flatMap((p) =>
    p.valid
      ? [
          right - horizontal.y(p.x / dx.scale) / 0.72 - centerX,
          vertical.y(p.y / dy.scale) - centerY,
          visible[p.g] ? radius * (Math.sqrt(p.size) / Math.sqrt(max)) : 0,
        ]
      : [0, 0, 0],
  )
  const values = useChartTween(coords, options.animated, ref)
  const items = dots.map(({ label, valid, g, x, y, size, color }, i) => ({
    x: centerX + values[3 * i],
    y: centerY + values[3 * i + 1],
    r: values[3 * i + 2],
    color,
    label,
    disabled: !valid || !visible[g],
    rows: [
      { name: xLabel, value: chartValue(x, { unit: xUnit }) },
      { name: yLabel, value: chartValue(y, options) },
      { name: sizeLabel, value: chartValue(size, { unit: sizeUnit }), color },
    ],
  }))
  function hitTest(x: number, y: number) {
    let best = Infinity,
      match: number | null = null
    items.forEach((p, i) => {
      if (p.disabled) return
      const d = Math.hypot(p.x - x, p.y - y)
      if (d > Math.max(17, p.r + 4)) return
      const score = d <= p.r ? d : d + radius
      if (score < best || (score === best && p.r < items[match ?? i].r)) {
        match = i
        best = score
      }
    })
    return match
  }
  const order = items.map((_, i) => i).sort((a, b) => items[b].r - items[a].r)
  const key = (
    <>
      {legend}
      {sizeLegend && max > 0 && (
        <div className="yd-area-key">
          <span>面积 · {sizeLabel}</span>
          {(min === max ? [max] : [min, max]).map((n) => (
            <span key={n}>
              <i style={{ width: 20 * Math.sqrt(n / max) }} />
              {chartValue(n, { unit: sizeUnit })}
            </span>
          ))}
        </div>
      )}
    </>
  )
  return (
    <ChartFrame
      options={{ 'aria-label': '气泡图', ...options }}
      sizeRef={ref}
      items={items}
      legend={key}
      height={height}
      hitTest={hitTest}
      empty={!max}
    >
      {({ active }) => {
        const selected = active !== null ? items[active] : null
        const renderOrder = active === null ? order : [...order.filter((i) => i !== active), active]
        const names = showLabels
          ? bubbleLabels(
              items,
              active === null ? order : [active, ...order.filter((i) => i !== active)],
              active,
              gutter,
              width,
              height,
            )
          : []
        return (
          <svg aria-hidden className="yuani-bubble" width={width} height={height}>
            <defs>
              <radialGradient id={id} cx=".32" cy=".24" r=".88">
                <stop stopColor="#fff" stopOpacity=".45" />
                <stop offset=".52" stopColor="#fff" stopOpacity=".09" />
                <stop offset="1" stopColor="#12356b" stopOpacity=".1" />
              </radialGradient>
            </defs>
            <g fontSize={11} fill="var(--yuani-muted)">
              <text x={1} y={13}>
                {shorten(heading(yLabel, options.unit), width * 0.47)}
              </text>
              <text x={width - 1} y={13} textAnchor="end">
                {shorten(heading(xLabel, xUnit), width * 0.5 - 17)} →
              </text>
              {vertical.lines.map((line, i) => (
                <g key={i}>
                  {(grid || !line.number) && (
                    <line
                      x1={gutter}
                      x2={width - 1}
                      y1={line.y}
                      y2={line.y}
                      stroke="var(--yuani-border)"
                      strokeDasharray={line.number ? '3 4' : undefined}
                    />
                  )}
                  <text x={gutter - 6} y={line.y + 4} textAnchor="end">
                    {shorten(line.label, gutter - 7)}
                  </text>
                </g>
              ))}
              {indices.map((i) => {
                const t = ticks[i],
                  x = right - t.y / 0.72
                const label = shorten(t.label, span / Math.max(1, indices.length - 1) - 5)
                return (
                  <g key={i}>
                    {(grid || !t.number) && (
                      <line
                        x1={x}
                        y1={top - pad + 2}
                        x2={x}
                        y2={bottom + pad}
                        stroke="var(--yuani-border)"
                        strokeDasharray={t.number ? '3 4' : undefined}
                      />
                    )}
                    <text x={Math.min(width - textWidth(label) / 2, x)} y={height - 5} textAnchor="middle">
                      {label}
                    </text>
                  </g>
                )
              })}
            </g>
            {selected && (
              <path
                d={'M' + gutter + ' ' + selected.y + 'H' + selected.x + 'V' + (bottom + pad)}
                stroke={selected.color}
                strokeDasharray="3 4"
                fill="none"
                opacity=".65"
              />
            )}
            {renderOrder.map((i) => {
              const p = items[i]
              if (!p.r && p.disabled) return null
              return (
                <g
                  key={i}
                  className="yd-bubble"
                  opacity={selected && active !== i ? 0.54 : 1}
                  transform={'translate(' + p.x + ' ' + p.y + ')'}
                >
                  {active === i && (
                    <circle
                      className="yd-ring"
                      r={p.r + 4}
                      fill={p.color}
                      fillOpacity=".1"
                      stroke={p.color}
                      strokeWidth={1.35}
                    />
                  )}
                  <circle
                    className="yd-disc"
                    r={p.r}
                    fill={p.color}
                    fillOpacity=".9"
                    stroke="var(--yuani-surface)"
                    strokeWidth={1.25}
                  />
                  <circle r={Math.max(0, p.r - 0.8)} fill={'url(#' + id + ')'} />
                </g>
              )
            })}
            {names.map(({ text, cx, cy, i }) => (
              <text
                key={i}
                className="yd-label"
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={active === i ? 660 : 530}
                fill="var(--yuani-text)"
                stroke="var(--yuani-surface)"
                paintOrder="stroke"
                strokeWidth={3}
                strokeLinejoin="round"
                opacity={active === null || i === active ? 1 : 0.75}
              >
                {text}
              </text>
            ))}
          </svg>
        )
      }}
    </ChartFrame>
  )
}

function stat(n: number) {
  return n === 0 ? '0' : n < 0.001 || n >= 1e6 ? compactNumber(n) : String(+n.toPrecision(4))
}
const headings = { count: '频数', percent: '占比', density: '概率密度' }

export function Histogram({
  data,
  bins,
  min,
  max,
  mode = 'count',
  showValues = false,
  grid = true,
  gap = 2,
  color = chartColor(0),
  ...options
}: HistogramProps) {
  const distribution = useMemo(() => histogramBins(data, { bins, min, max }), [data, bins, min, max])
  const n = distribution.length
  const { ref, width, height } = useChartSize(options.height)
  const id = useId()
  const top = showValues ? 37 : 26,
    bottom = height - 27
  const domain = scaleFor(
    distribution.map((b) => b[mode]),
    true,
  )
  const vertical = axis(domain, top, bottom)
  // A nice numeric step (e.g. 0.8) may produce no non-zero integer
  // ticks. Re-sample small frequency scales at whole sample counts.
  const lines =
    mode === 'count' && vertical.lines.some((t) => !Number.isInteger(t.number))
      ? ticksFor(domain.high + 1, bottom - top, 36).map((number) => ({
          number,
          label: String(number),
          y: vertical.y(number),
        }))
      : vertical.lines
  const left = Math.min(width * 0.27, Math.max(14, ...lines.map((t) => textWidth(t.label))) + 9)
  const edges = distribution.map((b) => compactNumber(b.low))
  if (n) edges.push(compactNumber(distribution[n - 1].high))
  const right = Math.max(left + 1, width - Math.min(width * 0.13, Math.max(7, textWidth(edges[n] ?? '') / 2)))
  const slot = (right - left) / Math.max(1, n)
  const bar = slot - Math.min(slot * 0.42, Number.isFinite(gap) ? Math.max(0, gap) : 2)
  const indices = ticksFor(edges.length, right - left, Math.max(36, ...edges.map((t) => textWidth(t) + 10)))
  const edgeValue = (v: number) => (options.formatValue ? options.formatValue(v) : compactNumber(v))
  const suffix = !options.formatValue && options.unit ? ' ' + options.unit.trim() : ''
  // A fixed number of animated heights allows a change in bin count to
  // interpolate instead of snapping to a new array.
  const heights = useChartTween(
    Array.from({ length: 60 }, (_, i) =>
      i < n ? bottom - vertical.y(distribution[i][mode] / domain.scale) : 0,
    ),
    options.animated,
    ref,
  )
  const items = distribution.map((b, i) => {
    const count = chartValue(b.count, {}),
      percent = stat(b.percent) + '%',
      density = stat(b.density)
    const low = edgeValue(b.low),
      high = edgeValue(b.high)
    const label =
      (low === high && !options.formatValue ? '[' + b.low + ', ' + b.high : '[' + low + ', ' + high) +
      (i === n - 1 ? ']' : ')') +
      suffix
    return {
      label,
      x: left + (i + 0.5) * slot,
      y: bottom - heights[i],
      text: { count, percent, density }[mode],
      rows: [
        { name: '频数', value: count, color },
        { name: '占比', value: percent },
        { name: '概率密度', value: density },
      ],
    }
  })
  const labelsFit = items.every(({ text }) => textWidth(text) + 3 < slot)
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      items={items}
      options={{ 'aria-label': '直方图', ...options }}
      empty={!n}
      hitTest={(x) => (x < left || x > right ? null : Math.min(n - 1, Math.floor((x - left) / slot)))}
    >
      {({ active }) => (
        <svg className="yuani-histogram" width={width} height={height} aria-hidden>
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor={color} />
              <stop offset="1" stopColor={color} stopOpacity=".62" />
            </linearGradient>
          </defs>
          <g fontSize={11} fill="var(--yuani-muted)">
            <text x={1} y={13}>
              {headings[mode]}
              {mode === 'percent' ? ' · %' : ''}
            </text>
            <text x={width - 1} y={13} textAnchor="end">
              {shorten(heading('区间', options.unit), width * 0.52)} →
            </text>
            {lines.map((t, i) => (
              <g key={i}>
                <text x={left - 7} y={t.y + 4} textAnchor="end">
                  {shorten(t.label, left - 8)}
                </text>
                {(grid || !t.number) && (
                  <line
                    x1={left}
                    x2={right}
                    y1={t.y}
                    y2={t.y}
                    stroke={t.number ? 'var(--yuani-border)' : 'var(--yuani-control-border)'}
                    strokeDasharray={t.number ? '3 4' : undefined}
                  />
                )}
              </g>
            ))}
            {indices.map((i) => {
              const label = shorten(edges[i], (right - left) / Math.max(1, indices.length - 1) - 5)
              const x = left + i * slot
              return (
                <g key={i}>
                  <path d={'M' + x + ' ' + bottom + 'v4'} stroke="var(--yuani-control-border)" />
                  <text
                    x={Math.max(textWidth(label) / 2, Math.min(x, width - textWidth(label) / 2))}
                    y={height - 6}
                    textAnchor="middle"
                  >
                    {label}
                  </text>
                </g>
              )
            })}
          </g>
          {active !== null && (
            <rect
              className="yd-band"
              x={left + slot * active}
              width={slot}
              y={20}
              height={bottom - 20}
              rx={4}
              fill={color}
              opacity=".09"
            />
          )}
          {items.map(({ x, y, text }, i) => (
            <g key={i}>
              <path
                className="yd-bar"
                fill={active === i ? color : 'url(#' + id + ')'}
                opacity={active === null || active === i ? 1 : 0.64}
                d={column(x - bar / 2, bar, bottom, y, Math.min(4, bar * 0.16))}
              />
              {showValues && (labelsFit || (active === i && textWidth(text) + 3 < right - left)) && (
                <text
                  className="yd-label"
                  x={Math.max(left + textWidth(text) / 2, Math.min(width - textWidth(text) / 2, x))}
                  y={y - 7}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  fill="var(--yuani-text)"
                >
                  {text}
                </text>
              )}
            </g>
          ))}
        </svg>
      )}
    </ChartFrame>
  )
}
