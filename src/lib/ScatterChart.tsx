import { useId } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartLegend,
  useChartSize,
  useChartTween,
  type ChartOptions,
} from './ChartFrame.tsx'
import { axis, bands, shorten, textWidth } from './cartesianGeometry.ts'

export type ScatterPoint = {
  label: string
  x: number
  y: number
  size?: number
  group?: string
  color?: string
}
export type ScatterChartProps = ChartOptions & {
  data: readonly ScatterPoint[]
  xLabel?: string
  yLabel?: string
  xUnit?: string
  radius?: number
  grid?: boolean
  trend?: boolean
  zeroBaseline?: boolean
}

type Dot = { x: number; y: number }
// Fit visible points in screen space, where both axes are already linear
// and the magnitudes remain small even for scientific data.
function regression(dots: Dot[], left: number, right: number) {
  if (dots.length < 2) return null
  const meanX = dots.reduce((s, p) => s + p.x, 0) / dots.length
  const meanY = dots.reduce((s, p) => s + p.y, 0) / dots.length
  let variance = 0,
    covariance = 0
  for (const p of dots) {
    variance += (p.x - meanX) ** 2
    covariance += (p.x - meanX) * (p.y - meanY)
  }
  if (variance < 1e-9) return null
  const valueAt = (x: number) => meanY + ((x - meanX) * covariance) / variance
  return (
    <line
      x1={left}
      x2={right}
      y1={valueAt(left)}
      y2={valueAt(right)}
      stroke="var(--yuani-muted)"
      strokeDasharray="5 5"
      strokeWidth={1.5}
    />
  )
}

export function ScatterChart({
  data,
  xLabel = 'X',
  yLabel = 'Y',
  xUnit = '',
  radius = 6,
  grid = true,
  trend = false,
  zeroBaseline = false,
  'aria-label': label = '散点图',
  ...options
}: ScatterChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const id = useId()
  const groups = new Map<string, number>()
  const palette: { name: string; color: string; disabled: boolean }[] = []
  const valid = data.map((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
  const group = data.map((p, i) => {
    const key = p.group || '样本'
    if (!groups.has(key)) {
      groups.set(key, groups.size)
      palette.push({ name: key, color: p.color ?? chartColor(palette.length), disabled: true })
    }
    const k = groups.get(key)!
    if (valid[i]) palette[k].disabled = false
    return k
  })
  const { visible, legend } = useChartLegend(palette, options.legend ?? data.some((p) => !!p.group))
  const show = valid.map((v, i) => v && visible[group[i]])
  function domain(key: 'x' | 'y') {
    return bands(
      [{ name: key, values: data.map((p, i) => (show[i] ? p[key] : null)) }],
      data.length,
      [true],
      false,
      zeroBaseline,
    )
  }
  const dx = domain('x'),
    dy = domain('y')
  const base = Number.isFinite(radius) ? Math.max(2, Math.min(14, radius)) : 6
  const size = (p: ScatterPoint) => (Number.isFinite(p.size) && p.size! > 0 ? p.size! : 1)
  const maxSize = data.reduce((m, p, i) => (show[i] ? Math.max(m, size(p)) : m), 1)
  const cap = Math.min(19, base * 2, height * 0.09, width * 0.08)
  const pad = cap + 4
  const top = 20 + pad,
    bottom = Math.max(top + 1, height - 24 - pad)
  const vertical = axis(dy, top, bottom)
  const left = Math.min(width * 0.3, Math.max(14, ...vertical.lines.map((t) => textWidth(t.label))) + pad + 3)
  const right = Math.max(left + 1, width - pad)
  const span = right - left
  const horizontal = axis(dx, 0, Math.max(1, span * 0.68))
  const x = (v: number) => right - horizontal.y(v) / 0.68
  const ticks = horizontal.lines
  const longest = ticks.reduce((w, t) => Math.max(w, textWidth(t.label)), 30)
  const count = Math.max(2, Math.min(ticks.length, 1 + Math.floor(span / (longest + 12))))
  const indices =
    ticks.length < 2
      ? ticks.map((_, i) => i)
      : Array.from({ length: count }, (_, i) => Math.round((i * (ticks.length - 1)) / (count - 1)))
  const coords = data.flatMap((p, i) => {
    const r = p.size === undefined ? base : Math.max(3, cap * Math.sqrt(size(p) / maxSize))
    return show[i]
      ? [x(p.x / dx.scale) - left, vertical.y(p.y / dy.scale) - bottom, Math.min(cap, r)]
      : [0, 0, 0]
  })
  const values = useChartTween(coords, options.animated, ref)
  const items = data.map((p, i) => {
    const color = p.color ?? palette[group[i]].color
    return {
      x: left + values[3 * i],
      y: bottom + values[3 * i + 1],
      r: values[3 * i + 2],
      label: p.label,
      disabled: !show[i],
      color,
      rows: [
        { name: xLabel, value: chartValue(p.x, { unit: xUnit }), color },
        { name: yLabel, value: chartValue(p.y, options), color },
      ],
    }
  })
  function hitTest(px: number, py: number) {
    let best: number | null = null,
      distance = Infinity
    items.forEach((p, i) => {
      const d = Math.hypot(px - p.x, py - p.y)
      if (!p.disabled && d <= Math.max(19, p.r + 6) && d <= distance) {
        best = i
        distance = d
      }
    })
    return best
  }
  const xTitle = xLabel + (xUnit ? ' · ' + xUnit : '')
  const yTitle = yLabel + (options.unit ? ' · ' + options.unit : '')
  return (
    <ChartFrame
      options={{ ...options, 'aria-label': label }}
      sizeRef={ref}
      height={height}
      items={items}
      legend={legend}
      empty={dx.empty}
      hitTest={hitTest}
    >
      {({ active }) => {
        const current = active === null ? null : items[active]
        return (
          <svg className="yuani-scatter" width={width} height={height} aria-hidden>
            <defs>
              <clipPath id={id}>
                <rect x={left} y={top} width={span} height={bottom - top} />
              </clipPath>
            </defs>
            <g fontSize={11} fill="var(--yuani-muted)">
              <text x={1} y={13}>
                {shorten(yTitle, width * 0.48)}
              </text>
              <text x={width - 1} textAnchor="end" y={13}>
                {shorten(xTitle, width * 0.48 - 15)} →
              </text>
              {vertical.lines.map((line, i) => (
                <g key={i}>
                  {(grid || i === 0 || line.number === 0) && (
                    <line
                      x1={left - pad + 6}
                      x2={right + pad - 4}
                      y1={line.y}
                      y2={line.y}
                      stroke="var(--yuani-border)"
                      strokeDasharray={line.number ? '3 4' : undefined}
                    />
                  )}
                  <text x={Math.max(left - pad, 12)} textAnchor="end" y={line.y + 4}>
                    {shorten(line.label, left - pad)}
                  </text>
                </g>
              ))}
              {indices.map((i) => {
                const t = ticks[i]
                if (!t) return null
                const xx = right - t.y / 0.68
                const text = shorten(t.label, span / (count - 1) - 4)
                return (
                  <g key={i}>
                    {(grid || !t.number) && (
                      <line
                        x1={xx}
                        x2={xx}
                        y1={top}
                        y2={bottom}
                        stroke="var(--yuani-border)"
                        strokeDasharray={t.number ? '3 4' : undefined}
                      />
                    )}
                    <text x={Math.min(width - textWidth(text) / 2, xx)} textAnchor="middle" y={height - 6}>
                      {text}
                    </text>
                  </g>
                )
              })}
            </g>
            {trend && (
              <g clipPath={'url(#' + id + ')'}>
                {regression(
                  items.filter((p) => !p.disabled),
                  left,
                  right,
                )}
              </g>
            )}
            {current && (
              <path
                d={'M' + (left - pad + 4) + ' ' + current.y + 'H' + current.x + 'V' + (bottom + pad)}
                fill="none"
                stroke={current.color}
                strokeDasharray="3 4"
              />
            )}
            {items.map((p, i) =>
              p.disabled ? null : (
                <circle
                  key={i}
                  className="ys-dot"
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  fill={p.color}
                  opacity={current && i !== active ? 0.43 : 0.88}
                  stroke="var(--yuani-surface)"
                  strokeWidth={1.5}
                />
              ),
            )}
            {current && (
              <g key={active} className="ys-focus" fill={current.color}>
                <circle
                  cx={current.x}
                  cy={current.y}
                  r={current.r + 4}
                  fillOpacity={0.14}
                  stroke={current.color}
                  strokeWidth={1.4}
                />
                <circle
                  cx={current.x}
                  cy={current.y}
                  r={current.r}
                  stroke="var(--yuani-surface)"
                  strokeWidth={1.5}
                />
              </g>
            )}
          </svg>
        )
      }}
    </ChartFrame>
  )
}
