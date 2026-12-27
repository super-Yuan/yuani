import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartLegend,
  useChartTween,
  type ChartDatum,
  type ChartOptions,
} from './ChartFrame.tsx'
import { polar, sector, tau, bound } from './hierarchyGeometry.ts'
import { shorten, textWidth } from './cartesianGeometry.ts'

export type RoseChartProps = ChartOptions & {
  data: readonly ChartDatum[]
  scale?: 'area' | 'radius'
  innerRadius?: number
  max?: number
  startAngle?: number
  gap?: number
  grid?: boolean
  showLabels?: boolean
  centerLabel?: string
}

export function RoseChart({
  data,
  scale = 'area',
  innerRadius = 0.26,
  max,
  startAngle = 0,
  gap = 3,
  grid = true,
  showLabels = true,
  centerLabel = '合计',
  ...options
}: RoseChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const entries = data.map(({ label, value, color }, i) => ({
    name: label,
    color: color ?? chartColor(i),
    disabled: !Number.isFinite(value) || value < 0,
    value: chartValue(value, options),
  }))
  const { legend, visible } = useChartLegend(entries, options.legend)
  const amounts = data.map((d, i) => (visible[i] ? d.value : 0))
  const peak = amounts.reduce((m, v) => Math.max(m, v), 0)
  const sum = amounts.reduce((s, n) => s + n, 0)
  const limit = max !== undefined && Number.isFinite(max) && max > 0 ? max : peak || 1
  const per = tau / Math.max(1, data.length)
  const padding = (bound(gap, 0, (per * 90) / Math.PI, 3) * Math.PI) / 180
  const x = width / 2,
    y = height / 2
  const labels = showLabels && width >= 160 && height >= 145
  const space = labels
    ? Math.min(
        width * 0.18,
        76,
        data.reduce((a, d) => Math.max(a, textWidth(d.label) + 11), 24),
      )
    : 8
  const radius = Math.max(8, Math.min(y - (labels ? 22 : 8), x - space))
  const center = bound(innerRadius, 0, 0.78, 0.26)
  const rotation = Number.isFinite(startAngle) ? ((startAngle % 360) * Math.PI) / 180 : 0
  const ratios = amounts.map((v) => {
    const t = Math.min(1, v / limit)
    return scale === 'radius'
      ? center + (1 - center) * t
      : Math.sqrt(center * center + (1 - center * center) * t)
  })
  const [angle, hole, ...sizes] = useChartTween([rotation, center, ...ratios], options.animated, ref)
  const inside = radius * hole
  const used: { x: number; y: number; w: number }[] = []
  const items = data.map(({ label, value }, i) => {
    const a = angle + i * per
    const r = Math.max(inside, sizes[i] * radius)
    const [cx, cy] = polar(a, (r + inside) / 2)
    const [lx, ly] = polar(a, radius + 13)
    const maxWidth = Math.min(
      width - 6,
      Math.max(17, Math.abs(lx) < 0.1 ? width - 8 : x - Math.abs(lx) + Math.min(48, space)),
    )
    const caption = shorten(label, maxWidth)
    const w = textWidth(caption),
      tx = Math.max(w / 2 - x + 1, Math.min(x - w / 2 - 1, lx + Math.sin(a) * w * 0.47))
    const show =
      labels &&
      visible[i] &&
      !used.some((p) => Math.abs(p.x - tx) < (p.w + w) / 2 + 4 && Math.abs(p.y - ly) < 15)
    if (show) used.push({ x: tx, y: ly, w })
    return {
      label,
      x: cx + x,
      y: cy + y,
      tx,
      ly,
      caption,
      show,
      disabled: !visible[i],
      a,
      r,
      rows: [
        { name: '数值', value: chartValue(value, options), color: entries[i].color },
        { name: '占比', value: sum > 0 ? ((value / sum) * 100).toFixed(1) + '%' : '—' },
      ],
    }
  })
  function hit(px: number, py: number) {
    const dx = px - x,
      dy = py - y,
      d = Math.hypot(dx, dy)
    const near = items.findIndex(
      (item) =>
        item.show && Math.abs(dx - item.tx) <= textWidth(item.caption) / 2 + 4 && Math.abs(dy - item.ly) < 9,
    )
    if (near >= 0) return near
    if (d < Math.max(1, inside - 2) || d > radius + 7) return null
    const turn = (Math.atan2(dx, -dy) - angle + per / 2 + 2 * tau) % tau
    return Math.min(data.length - 1, Math.floor(turn / per))
  }
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      options={{ 'aria-label': '玫瑰图', ...options }}
      legend={legend}
      items={items}
      hitTest={hit}
      empty={!peak || !Number.isFinite(sum)}
    >
      {({ active }) => {
        const name = active === null ? centerLabel : data[active].label
        const text = chartValue(active === null ? sum : data[active].value, options)
        return (
          <svg width={width} height={height} className="yuani-rose" aria-hidden>
            <g transform={'translate(' + x + ' ' + y + ')'}>
              {grid &&
                [1, 2, 3, 4].map((level) => (
                  <circle
                    key={level}
                    r={inside + ((radius - inside) * level) / 4}
                    stroke="var(--yuani-border)"
                    fill="none"
                    strokeDasharray={level === 4 ? undefined : '2 4'}
                  />
                ))}
              {items.map(({ a, r, disabled, show, tx, ly, caption }, i) => {
                const color = entries[i].color,
                  current = i === active
                const start = a - (per - padding) / 2,
                  end = a + (per - padding) / 2
                return (
                  <g key={i}>
                    {current && (
                      <path
                        className="yr-guide"
                        d={sector(start, end, inside, radius + 4)}
                        fill={color}
                        fillOpacity={0.13}
                        stroke={color}
                        strokeWidth={1.2}
                      />
                    )}
                    {r > inside && (
                      <path
                        className="yr-petal"
                        d={sector(start, end, inside, r)}
                        fill={color}
                        opacity={disabled ? 0 : active === null || current ? 0.96 : 0.64}
                      />
                    )}
                    {show && (
                      <text
                        x={tx}
                        y={ly + 4}
                        fontSize={11}
                        fill={current ? 'var(--yuani-text)' : 'var(--yuani-muted)'}
                        textAnchor="middle"
                        fontWeight={current ? 650 : 460}
                      >
                        {caption}
                      </text>
                    )}
                  </g>
                )
              })}
              {inside >= 21 && (
                <g className="yr-center" key={active} textAnchor="middle">
                  {inside > 25 && (
                    <text y={-4} fontSize={11} fill="var(--yuani-muted)">
                      {shorten(name, inside * 1.65)}
                    </text>
                  )}
                  <text
                    y={inside > 25 ? 12 : 4}
                    fontSize={Math.min(16, Math.max(10, (inside * 20) / Math.max(1, textWidth(text))))}
                    fontWeight={680}
                    fill="var(--yuani-text)"
                  >
                    {shorten(text, inside * 2.05)}
                  </text>
                </g>
              )}
            </g>
          </svg>
        )
      }}
    </ChartFrame>
  )
}
