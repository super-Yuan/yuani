import { ChartFrame, chartValue, useChartSize, useChartTween, type ChartOptions } from './ChartFrame.tsx'
import { axis, bands, column, compactNumber, shorten, textWidth } from './cartesianGeometry.ts'

export type WaterfallStep = { label: string; color?: string } & (
  | { kind?: 'change'; value: number }
  | { kind: 'total'; value?: never }
)
export type WaterfallChartProps = ChartOptions & {
  data: readonly WaterfallStep[]
  start?: number
  grid?: boolean
  connectors?: boolean
  showValues?: boolean
  radius?: number
  positiveColor?: string
  negativeColor?: string
  totalColor?: string
}

export function WaterfallChart({
  data,
  start = 0,
  grid = true,
  connectors = true,
  showValues = true,
  radius = 4,
  positiveColor = '#0b9e8c',
  negativeColor = '#e96955',
  totalColor = 'var(--yuani-chart-1)',
  ...options
}: WaterfallChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  let sum = start
  const steps = data.map((d) => {
    const total = d.kind === 'total',
      base = total ? 0 : sum
    const value = total ? sum : d.value
    if (!total) sum += value
    const color = d.color ?? (total ? totalColor : value >= 0 ? positiveColor : negativeColor)
    return { label: d.label, value, total, color, base, end: sum }
  })
  const invalid = !Number.isFinite(start) || !steps.length || steps.some((s) => !Number.isFinite(s.end))
  const samples = invalid ? [] : steps.flatMap((s) => [s.base, s.end])
  const domain = bands([{ name: '', values: samples }], samples.length, [true], false, true)
  const top = showValues ? 23 : 10,
    bottom = height - (showValues ? 44 : 29)
  const { lines, origin, y } = axis(domain, top, bottom)
  const left = Math.min(width * 0.3, Math.max(10, ...lines.map((t) => textWidth(t.label))) + 10)
  const slot = Math.max(1, width - left - 2) / Math.max(1, data.length)
  const bar = Math.min(74, slot * 0.64)
  const radiusPx = Number.isFinite(radius) ? Math.max(0, radius) : 4
  const values = useChartTween(
    samples.map((v) => y(v / domain.scale) - origin),
    options.animated,
    ref,
  )
  const items = steps.map(({ base, end, total, value, label, color }, i) => {
    const sign = !total && value > 0 ? '+' : ''
    const rows = total
      ? [{ name: '合计', value: chartValue(end, options), color }]
      : [
          { name: '变动前', value: chartValue(base, options) },
          { name: '本项', value: sign + chartValue(value, options), color },
          { name: '变动后', value: chartValue(end, options) },
        ]
    return {
      x: left + (i + 0.5) * slot,
      y: origin + values[2 * i + 1],
      from: origin + values[2 * i],
      label,
      color,
      rows,
      text: sign + compactNumber(value),
    }
  })
  const legend = options.legend !== false && (
    <div className="yuani-chart-key" role="group" aria-label="图例">
      {['增加', '减少', '合计'].map((name, i) => (
        <span key={name}>
          <i style={{ background: [positiveColor, negativeColor, totalColor][i] }} />
          {name}
        </span>
      ))}
    </div>
  )
  const stride = Math.max(1, Math.ceil(26 / slot))
  return (
    <ChartFrame
      options={{ 'aria-label': '瀑布图', ...options }}
      sizeRef={ref}
      height={height}
      items={items}
      empty={invalid}
      legend={legend}
      hitTest={(x) => (x < left ? null : Math.floor((x - left) / slot))}
    >
      {({ active }) => (
        <svg width={width} height={height} className="yuani-waterfall" aria-hidden>
          <g fontSize={11} fill="var(--yuani-muted)">
            {lines.map((line, i) => (
              <g key={i}>
                <text x={left - 7} y={line.y + 4} textAnchor="end">
                  {shorten(line.label, left - 8)}
                </text>
                {(grid || line.number === 0) && (
                  <line
                    x1={left}
                    x2={width}
                    y1={line.y}
                    y2={line.y}
                    stroke={line.number ? 'var(--yuani-border)' : 'var(--yuani-control-border)'}
                    strokeDasharray={line.number ? '3 4' : undefined}
                  />
                )}
              </g>
            ))}
          </g>
          {active !== null && (
            <rect
              className="yw-highlight"
              x={left + active * slot}
              y={2}
              width={slot}
              height={height - 24}
              fill="var(--yuani-primary-soft)"
              opacity=".65"
              rx="6"
            />
          )}
          {items.map(({ x, y: to, from, label, text, color }, i) => (
            <g key={i}>
              {connectors && i < data.length - 1 && (
                <line
                  x1={x + bar / 2}
                  x2={x + slot - bar / 2}
                  y1={to}
                  y2={to}
                  stroke="var(--yuani-control-border)"
                  strokeDasharray="3 3"
                />
              )}
              <path
                className="yw-bar"
                d={column(x - bar / 2, bar, from, Math.abs(to - from) < 1 ? from - 1 : to, radiusPx)}
                fill={color}
                opacity={active === null || active === i ? 1 : 0.62}
              />
              {showValues && textWidth(text) + 2 < slot && (
                <text
                  x={x}
                  y={to + (steps[i].value < 0 ? 15 : -7)}
                  fontSize={11}
                  fill="var(--yuani-text)"
                  textAnchor="middle"
                  fontWeight={570}
                >
                  {text}
                </text>
              )}
              {i % stride === 0 && (
                <text
                  x={x}
                  y={height - 6}
                  fill={active === i ? 'var(--yuani-primary)' : 'var(--yuani-muted)'}
                  fontSize={11}
                  textAnchor="middle"
                >
                  {shorten(label, slot - 1)}
                </text>
              )}
            </g>
          ))}
        </svg>
      )}
    </ChartFrame>
  )
}
