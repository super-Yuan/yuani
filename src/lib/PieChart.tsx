import { useId } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartLegend,
  useChartSize,
  useChartTween,
  type ChartDatum,
  type ChartOptions,
} from './ChartFrame.tsx'

export type PieChartProps = ChartOptions & {
  data: readonly ChartDatum[]
  /** Fraction of the outer radius, from 0 for a solid pie to 0.86. */
  innerRadius?: number
  centerLabel?: string
  showPercent?: boolean
  /** Degrees clockwise from the top. */
  startAngle?: number
}

const tau = Math.PI * 2
function point(angle: number, r: number) {
  return [Math.sin(angle) * r, -Math.cos(angle) * r]
}
function slice(from: number, to: number, r: number, hole: number) {
  // Two arcs also cover the case of a single wedge forming a complete disk.
  const half = (from + to) / 2
  function arc(angle: number, radius: number, cw: number) {
    return 'A' + radius + ' ' + radius + ' 0 0 ' + cw + ' ' + point(angle, radius)
  }
  return (
    'M' +
    point(from, r) +
    arc(half, r, 1) +
    arc(to, r, 1) +
    (hole > 0 ? 'L' + point(to, hole) + arc(half, hole, 0) + arc(from, hole, 0) : 'L0 0') +
    'Z'
  )
}
function percent(n: number) {
  if (n > 0 && n < 0.001) return '<0.1%'
  if (n < 1 && n > 0.999) return '>99.9%'
  return +(n * 100).toFixed(1) + '%'
}
function compact(text: string, width: number, px: number) {
  let used = 0,
    line = ''
  for (const ch of text) {
    used += px * (ch.charCodeAt(0) > 255 ? 1 : 0.62)
    if (used > width) return Array.from(line).slice(0, -1).join('') + '…'
    line += ch
  }
  return text
}

export function PieChart({
  data,
  innerRadius = 0.58,
  centerLabel = '合计',
  showPercent = true,
  startAngle = 0,
  ...options
}: PieChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const id = useId()
  const colors = data.map((d, i) => d.color ?? chartColor(i))
  const values = data.map((d) => (Number.isFinite(d.value) && d.value > 0 ? d.value : 0))
  const { visible, legend } = useChartLegend(
    data.map(({ label }, i) => ({
      name: label,
      color: colors[i],
      value: chartValue(values[i], options),
      disabled: values[i] <= 0,
    })),
    options.legend,
  )
  const weights = values.map((v, i) => (visible[i] ? v : 0))
  const sum = weights.reduce((a, v) => a + v, 0)
  const empty = !sum || !Number.isFinite(sum)
  const fractions = weights.map((v) => (empty ? 0 : v / sum))
  const ratio = Number.isFinite(innerRadius) ? Math.max(0, Math.min(0.86, innerRadius)) : 0.58
  const rotation = Number.isFinite(startAngle) ? ((startAngle % 360) * tau) / 360 : 0
  const [radiusRatio, angle, ...shares] = useChartTween(
    [ratio, rotation, ...fractions],
    options.animated,
    ref,
  )
  const x = width / 2,
    y = height / 2
  const callouts = showPercent && width >= 280
  const r = Math.max(1, Math.min(y - (callouts ? 18 : 10), x - (callouts ? 72 : 10)))
  const hole = r * radiusRatio

  let cursor = 0
  const sectors = fractions.map((fraction, i) => {
    const span = (shares[i] ?? fraction) * tau
    const begin = cursor
    cursor += span
    const mid = angle + begin + span / 2
    return { begin, end: cursor, span, mid }
  })
  const items = data.map(({ label }, i) => {
    const [dx, dy] = point(sectors[i].mid, (hole + r) / 2)
    return {
      x: x + dx,
      y: y + dy,
      label,
      disabled: !weights[i],
      rows: [
        { name: '数值', color: colors[i], value: chartValue(values[i], options) },
        { name: '占比', value: percent(fractions[i]) },
      ],
    }
  })
  function hitTest(px: number, py: number) {
    const dx = px - x,
      dy = py - y
    const d = Math.hypot(dx, dy)
    if (d > r + 8 || d < Math.max(1, hole - 1)) return null
    const turn = (Math.atan2(dx, -dy) - angle + tau * 2) % tau
    const index = sectors.findIndex(({ begin, end }, i) => weights[i] > 0 && turn >= begin && turn < end)
    return index < 0 ? null : index
  }
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      options={{ 'aria-label': '饼图', ...options }}
      items={items}
      legend={legend}
      hitTest={hitTest}
      empty={empty}
    >
      {({ active }) => {
        const selected = active !== null && weights[active] ? active : null
        const occupied: number[][] = [[], []]
        const title = selected === null ? centerLabel : data[selected].label
        const amount = chartValue(selected === null ? sum : weights[selected], options)
        const font = Math.max(13, Math.min(24, (hole * 1.65) / Math.max(3, Array.from(amount).length * 0.69)))
        return (
          <svg
            width={width}
            height={height}
            aria-hidden
            className="yuani-pie-chart"
            data-animate={options.animated !== false}
          >
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor="#fff" stopOpacity=".14" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g transform={'translate(' + x + ' ' + y + ')'}>
              {sectors.map(({ begin, end, mid, span }, i) => {
                if (span <= 1e-8) return null
                const [tx, ty] = point(mid, selected === i ? 5 : 0)
                const path = slice(angle + begin, angle + end, r, hole)
                const gap = Math.min(2.5, span * r * 0.17)
                const side = Math.sin(mid) < 0 ? -1 : 1
                const [cx, cy] = point(mid, r + 7)
                const [dx, labelY] = point(mid, r + 10)
                // Skip colliding callouts. All shares remain available in the tooltip.
                const track = occupied[side === 1 ? 1 : 0]
                const label =
                  callouts &&
                  span > 0.02 &&
                  weights[i] > 0 &&
                  !track.some((other) => Math.abs(other - labelY) < 17)
                if (label) track.push(labelY)
                return (
                  <g key={i} className="yuani-pie-slice">
                    <g
                      className="yuani-pie-wedge"
                      opacity={selected === null || selected === i ? 1 : 0.7}
                      style={{ transform: 'translate(' + tx + 'px,' + ty + 'px)' }}
                    >
                      <path
                        d={path}
                        fill={colors[i]}
                        stroke="var(--yuani-surface)"
                        strokeWidth={span > tau - 0.0001 ? 0 : gap}
                        strokeLinejoin="round"
                      />
                      <path d={path} fill={'url(#' + id + ')'} />
                    </g>
                    {label && (
                      <g opacity={Math.min(1, Math.max(0, (cursor / tau) * 4 - 3))}>
                        <path
                          d={'M' + cx + ' ' + cy + ' L' + dx + ' ' + labelY + ' H' + side * (r + 20)}
                          fill="none"
                          stroke={colors[i]}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        <text
                          x={side * (r + 24)}
                          y={labelY + 4}
                          textAnchor={side === 1 ? 'start' : 'end'}
                          className="yuani-pie-percent"
                          data-active={selected === i}
                        >
                          {percent(fractions[i])}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
              {hole >= 31 && (
                <g textAnchor="middle" key={selected ?? 'total'} className="yuani-pie-sum">
                  <text y="-7" fontSize={12} fill="var(--yuani-muted)">
                    {compact(title, hole * 1.65, 12)}
                  </text>
                  <text y={font * 0.85} fontSize={font} fontWeight={640} fill="var(--yuani-text)">
                    {compact(amount, hole * 1.76, font)}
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
