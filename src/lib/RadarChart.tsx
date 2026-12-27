import { useId } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartLegend,
  useChartSize,
  useChartTween,
  type ChartOptions,
  type ChartSeries,
} from './ChartFrame.tsx'

export type RadarChartProps = ChartOptions & {
  labels: readonly string[]
  series: readonly ChartSeries[]
  max?: number
  levels?: number
  shape?: 'polygon' | 'circle'
  showDots?: boolean
}

function shorten(text: string, limit: number) {
  const chars = Array.from(text)
  return chars.length <= limit ? text : chars.slice(0, limit - 1).join('') + '…'
}
const turn = 2 * Math.PI

export function RadarChart({
  labels,
  series,
  max,
  levels = 5,
  shape = 'polygon',
  showDots = true,
  ...options
}: RadarChartProps) {
  const id = useId()
  const { width, height, ref } = useChartSize(options.height)
  const n = labels.length
  const rings = Number.isFinite(levels) ? Math.max(2, Math.min(8, Math.round(levels))) : 5
  const colors = series.map((item, i) => item.color ?? chartColor(i))
  const valid = series.map(
    (s) => n >= 3 && labels.every((_, j) => Number.isFinite(s.values[j]) && s.values[j]! >= 0),
  )
  const { visible, legend } = useChartLegend(
    series.map((s, i) => ({ name: s.name, color: colors[i], disabled: !valid[i] })),
    options.legend,
  )
  const empty = !visible.some(Boolean)
  const matrix = series.flatMap((s, i) => labels.map((_, j) => (visible[i] ? s.values[j]! : 0)))
  const limit =
    max !== undefined && Number.isFinite(max) && max > 0
      ? max
      : matrix.reduce((m, v) => Math.max(m, v), 0) || 1
  const fractions = useChartTween(
    matrix.map((v) => Math.min(v / limit, 1)),
    options.animated,
    ref,
  )
  const x = width / 2,
    y = height / 2
  const cap = Math.max(2, Math.min(8, Math.floor(width / 88)))
  const longest = labels.reduce((len, v) => Math.max(len, Math.min(cap, Array.from(v).length)), 1)
  const r = Math.max(8, Math.min(y - 29, x - 18 - longest * 12))
  const axes = labels.map((label, i) => {
    const angle = (turn * i) / n
    const sx = Math.sin(angle),
      sy = -Math.cos(angle)
    return { sx, sy, label }
  })
  function polygon(scale: number | number[]) {
    return axes
      .map(({ sx, sy }, i) => {
        const v = (typeof scale === 'number' ? scale : (scale[i] ?? 0)) * r
        return [sx * v, sy * v].join(',')
      })
      .join(' ')
  }
  function hitTest(px: number, py: number) {
    const dx = px - x,
      dy = py - y
    const length = Math.hypot(dx, dy)
    if (!n || length < 3 || length > r + longest * 12 + 20) return null
    return Math.round(((Math.atan2(dx, -dy) + turn) * n) / turn) % n
  }
  const items = axes.map(({ sx, sy, label }, j) => ({
    label,
    x: x + sx * r * 0.7,
    y: y + sy * r * 0.7,
    rows: series.flatMap((s, i) =>
      visible[i] ? [{ name: s.name, color: colors[i], value: chartValue(s.values[j]!, options) }] : [],
    ),
  }))
  // Preserve every data point when there isn't room for every axis caption.
  const skip = Math.max(1, Math.ceil((n * 42) / (turn * (r + 12))))
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      options={{ 'aria-label': '雷达图', ...options }}
      items={items}
      legend={legend}
      hitTest={hitTest}
      empty={empty}
    >
      {({ active }) => (
        <svg
          width={width}
          height={height}
          aria-hidden
          className="yuani-radar-chart"
          data-animate={options.animated !== false}
        >
          <defs>
            {series.map((_, i) => (
              <linearGradient key={i} id={id + '-' + i} x2="0" y2="1">
                <stop stopColor={colors[i]} stopOpacity=".27" />
                <stop offset="1" stopColor={colors[i]} stopOpacity=".06" />
              </linearGradient>
            ))}
          </defs>
          <g transform={'translate(' + x + ' ' + y + ')'}>
            {Array.from({ length: rings }, (_, i) => {
              const t = 1 - i / rings
              const props = {
                stroke: 'var(--yuani-border)',
                fill: i % 2 ? 'var(--yuani-surface)' : 'var(--yuani-canvas)',
              }
              return shape === 'circle' ? (
                <circle key={i} r={r * t} {...props} />
              ) : (
                <polygon key={i} points={polygon(t)} {...props} />
              )
            })}
            {axes.map(({ sx, sy }, i) => (
              <line key={i} x2={sx * r} y2={sy * r} className="yuani-radar-axis" data-active={i === active} />
            ))}
            {series.map((_, i) => {
              const values = fractions.slice(i * n, (i + 1) * n)
              if (!visible[i] && !values.some(Boolean)) return null
              return (
                <g key={i} stroke={colors[i]} className="yuani-radar-area" opacity={visible[i] ? 1 : 0}>
                  <polygon
                    points={polygon(values)}
                    strokeLinejoin="round"
                    strokeWidth={2.3}
                    fill={'url(#' + id + '-' + i + ')'}
                  />
                  {axes.map(({ sx, sy }, j) => {
                    const hot = j === active
                    const v = (values[j] ?? 0) * r
                    return (
                      (showDots || hot) && (
                        <g key={j} transform={'translate(' + sx * v + ' ' + sy * v + ')'}>
                          {hot && (
                            <circle
                              r="9"
                              fill={colors[i]}
                              fillOpacity=".16"
                              stroke="none"
                              className="yuani-radar-halo"
                            />
                          )}
                          <circle
                            r={hot ? 4.6 : 3.25}
                            fill="var(--yuani-surface)"
                            strokeWidth={hot ? 2.6 : 2}
                            className="yuani-radar-dot"
                          />
                        </g>
                      )
                    )
                  })}
                </g>
              )
            })}
            {axes.map(({ sx, sy, label }, i) => {
              const hot = active === i
              if (!hot && i % skip !== 0) return null
              const centered = Math.abs(sx) < 0.28
              const anchor = centered ? 'middle' : sx < 0 ? 'end' : 'start'
              const maxLetters = centered ? cap + 1 : cap
              return (
                <text
                  key={i}
                  x={sx * (r + 12)}
                  y={sy * (r + 17) + 4}
                  textAnchor={anchor}
                  className="yuani-radar-caption"
                  data-active={hot}
                >
                  {shorten(label, maxLetters)}
                </text>
              )
            })}
          </g>
        </svg>
      )}
    </ChartFrame>
  )
}
