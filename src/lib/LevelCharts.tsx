import { useId } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartTween,
  type ChartDatum,
  type ChartOptions,
} from './ChartFrame.tsx'
import { shorten, textWidth, compactNumber } from './cartesianGeometry.ts'
import { bound } from './hierarchyGeometry.ts'

type LevelOptions = Omit<ChartOptions, 'legend'>
export type LiquidFillChartProps = LevelOptions & {
  data: readonly ChartDatum[]
  max?: number
  shape?: 'circle' | 'rounded' | 'drop'
  outline?: boolean
  amplitude?: number
  duration?: number
  waves?: number
  valueMode?: 'percent' | 'value'
  showValue?: boolean
  showLabels?: boolean
}
const vessels = {
  circle: 'M0 -90a90 90 0 1 1 0 180a90 90 0 1 1 0-180Z',
  rounded: 'M-52 -90H52Q90 -90 90 -52V52Q90 90 52 90H-52Q-90 90 -90 52V-52Q-90 -90 -52 -90Z',
  drop: 'M-5 -87Q0 -94 5 -87C21 -62 71 -13 71 21A71 69 0 0 1 -71 21C-71 -13 -21 -62 -5 -87Z',
}
const positive = (value: number) => Number.isFinite(value) && value > 0
const valid = (value: number) => Number.isFinite(value) && value >= 0

// One wavelength spans 200 local units. The two control points on either side
// of a join have matching tangents so the animation loops without a seam.
function wave(y: number, amplitude: number) {
  let d = 'M-120 ' + y
  for (let i = 0; i < 3; i++)
    d += 'c37 ' + -amplitude * 1.35 + ' 63 ' + -amplitude * 1.35 + ' 100 0s63 ' + amplitude * 1.35 + ' 100 0'
  return d + 'V114H-120Z'
}
export function LiquidFillChart({
  data,
  max = 100,
  shape = 'circle',
  outline = true,
  amplitude = 0.055,
  duration = 4200,
  waves = 2,
  valueMode = 'percent',
  showValue = true,
  showLabels = true,
  ...options
}: LiquidFillChartProps) {
  const prefix = useId()
  const { width, height: requested, ref } = useChartSize(options.height)
  const limit = positive(max) ? max : 100
  const entries = data.flatMap((d, i) => (valid(d.value) ? [{ ...d, i }] : []))
  const n = entries.length
  const desired = Math.min(Math.max(1, Math.floor(width / 91)), Math.max(1, n))
  const rows = Math.max(1, Math.ceil(n / desired))
  const columns = Math.max(1, Math.ceil(n / rows))
  const height = Math.max(requested, rows * (showLabels ? 112 : 89))
  const cw = width / columns,
    ch = height / rows
  const side = Math.max(1, Math.min(cw - 6, ch - (showLabels ? 28 : 5)))
  const size = side / 200
  const period = bound(duration, 800, 60000, 4200)
  const layers = Math.round(bound(waves, 1, 3, 2))
  const depth = bound(amplitude, 0, 0.2, 0.055) * 90
  const path = vessels[shape] ?? vessels.circle
  const levels = useChartTween(
    data.map((d) => (valid(d.value) ? Math.min(d.value / limit, 1) : 0)),
    options.animated,
    ref,
  )
  const items = data.map(({ label }) => ({
    label,
    x: 0,
    y: 0,
    disabled: true,
    rows: [] as { name: string; value: string; color?: string }[],
  }))
  const cells = entries.map(({ value, label, color = chartColor(0), i }, k) => {
    const count = Math.min(columns, n - Math.floor(k / columns) * columns)
    const x = ((k % columns) + 0.5 + (columns - count) / 2) * cw
    const y = ch * (Math.floor(k / columns) + 0.5) - (showLabels ? 11 : 0)
    const raw = value / limit
    const percent = Number.isFinite(raw * 100) ? compactNumber(Number((raw * 100).toFixed(1))) + '%' : '—'
    items[i] = {
      x,
      y,
      label,
      disabled: false,
      rows: [
        { name: '当前', value: chartValue(value, options), color },
        { name: '上限', value: chartValue(limit, options) },
        { name: '占比', value: percent },
      ],
    }
    return { x, y, i, color, label, percent }
  })
  function hitTest(x: number, y: number) {
    return (
      cells.find((p) => Math.abs(p.x - x) < cw / 2 && Math.abs(p.y + (showLabels ? 11 : 0) - y) < ch / 2)
        ?.i ?? null
    )
  }
  return (
    <ChartFrame
      height={height}
      sizeRef={ref}
      options={{ 'aria-label': '水球图', ...options }}
      items={items}
      hitTest={hitTest}
      columns={columns}
    >
      {({ active }) => (
        <svg className="yuani-liquid" aria-hidden width={width} height={height}>
          {cells.map(({ x, y, i, color, label, percent }, k) => {
            const id = prefix + 'w' + i
            const fill = (part: string) => 'url(#' + id + part + ')'
            const level = levels[i]
            const top = 90 - 180 * level
            const amp = Math.min(depth, Math.max(0, 90 - Math.abs(top)) * 0.72)
            const current = i === active
            const drop = shape === 'drop'
            const txt =
              valueMode === 'percent'
                ? level === Math.min(1, data[i].value / limit)
                  ? percent
                  : Math.round(level * 100) + '%'
                : chartValue(data[i].value, options)
            const baseline = drop ? 16 : 1
            const valueText = (ink: string) => (
              <text
                fill={ink}
                textAnchor="middle"
                dominantBaseline="central"
                y={baseline}
                fontSize={Math.min(39, Math.max(17, ((drop ? 110 : 145) * 10) / Math.max(1, textWidth(txt))))}
                fontWeight={700}
                letterSpacing="-0.03em"
              >
                {shorten(txt, drop ? 68 : 87)}
              </text>
            )
            const layer = (j: number) => (
              <path
                key={j}
                className="yl-wave"
                style={{
                  animationDuration: period * (1 + j * 0.32) + 'ms',
                  animationDelay: -(period * (k * 0.23 + j * 0.31)) + 'ms',
                  animationDirection: j % 2 ? 'reverse' : 'normal',
                }}
                d={wave(top - amp * j * 0.51, amp * (1 - j * 0.15))}
                fill={j ? color : fill('gradient')}
                fillOpacity={j ? 0.25 : 1}
              />
            )
            return (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <g transform={'scale(' + size + ')'} color={color}>
                  <defs>
                    <clipPath id={id + 'container'}>
                      <path d={path} />
                    </clipPath>
                    <clipPath id={id + 'edge'}>{layer(0)}</clipPath>
                    <linearGradient id={id + 'gradient'} x1="0" y1="0" x2=".27" y2="1">
                      <stop stopColor="currentColor" />
                      <stop offset="1" stopColor="color-mix(in srgb, currentColor 70%, #032b55)" />
                    </linearGradient>
                    <radialGradient id={id + 'shine'} cx=".28" cy=".17" r=".8">
                      <stop stopColor="#fff" stopOpacity=".35" />
                      <stop offset=".6" stopColor="#fff" stopOpacity="0" />
                      <stop offset="1" stopColor="#123771" stopOpacity=".09" />
                    </radialGradient>
                  </defs>
                  {(current || outline) && (
                    <path
                      className="yl-rim"
                      transform="scale(1.065)"
                      d={path}
                      stroke={color}
                      fill="none"
                      strokeWidth={current ? 2.8 : 1.7}
                      strokeOpacity={current ? 1 : 0.52}
                    />
                  )}
                  <path d={path} fill={color} fillOpacity={0.095} />
                  <g clipPath={fill('container')}>
                    {Array.from({ length: layers }, (_, s) => layer(layers - 1 - s))}
                    <path d={path} fill={fill('shine')} />
                    {level > 0.12 && (
                      <g clipPath={fill('edge')} fill="#fff">
                        {[-48, 40, -32, 57, -14, 23].map((cx, b) => (
                          <circle
                            key={b}
                            className="yl-pearl"
                            r={1.3 + (b % 3)}
                            cx={cx}
                            cy={55 - ((b * 31) % 97)}
                            opacity=".3"
                            style={{
                              animationDelay: -(b * 0.83 + k * 0.73) + 's',
                              animationDuration: 4 + b * 0.66 + 's',
                            }}
                          />
                        ))}
                      </g>
                    )}
                    {showValue && (
                      <>
                        {valueText('var(--yuani-text)')}
                        <g clipPath={fill('edge')}>{valueText('white')}</g>
                      </>
                    )}
                  </g>
                </g>
                {showLabels && (
                  <text
                    textAnchor="middle"
                    y={side / 2 + 16}
                    fontSize={13}
                    fontWeight={current ? 660 : 520}
                    fill="var(--yuani-text)"
                  >
                    {shorten(label, cw - 8)}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
    </ChartFrame>
  )
}

export type BulletDatum = ChartDatum & { target: number; ranges?: readonly number[] }
export type BulletChartProps = LevelOptions & {
  data: readonly BulletDatum[]
  max?: number
  ranges?: readonly number[]
  colors?: readonly string[]
  targetColor?: string
  barWidth?: number
  showTarget?: boolean
  showValues?: boolean
  showAxis?: boolean
  grid?: boolean
}
const bands = ['#eef2fa', '#dde6f6', '#c9d8f1']
export function BulletChart({
  data,
  max,
  ranges,
  colors = bands,
  targetColor = 'var(--yuani-text)',
  barWidth = 12,
  showTarget = true,
  showValues = true,
  showAxis = true,
  grid = true,
  ...options
}: BulletChartProps) {
  const { width, height: requested, ref } = useChartSize(options.height)
  const entries = data.flatMap((d, i) => (valid(d.value) && valid(d.target) ? [{ ...d, i }] : []))
  const palette = colors.length ? colors : bands
  const peak = entries.reduce((m, e) => Math.max(m, e.value, e.target), 0)
  const limit = max !== undefined && positive(max) ? max : peak || 1
  const normalize = (v: number) => Math.min(1, v / limit)
  const amount = useChartTween(
    data.flatMap((d) => [valid(d.value) ? normalize(d.value) : 0, valid(d.target) ? normalize(d.target) : 0]),
    options.animated,
    ref,
  )
  const thick = bound(barWidth, 3, 22, 12)
  const bottom = showAxis ? 26 : 4
  const height = Math.max(requested, entries.length * (thick + 51) + bottom)
  const n = Math.max(1, entries.length)
  const row = (height - bottom) / n
  const left = 8,
    span = Math.max(1, width - left * 2)
  const steps = width > 390 ? 5 : width > 290 ? 4 : 2
  const ticks = Array.from({ length: steps + 1 }, (_, i) => ({
    x: left + (span * i) / steps,
    text: compactNumber(limit * (i / steps)),
  }))
  const items = data.map(({ label }) => ({
    label,
    x: 0,
    y: 0,
    disabled: true,
    rows: [] as { name: string; value: string; color?: string }[],
  }))
  const lines = entries.map(({ i, label, value, target, color = chartColor(0), ranges: custom }, k) => {
    const y = row * (k + 0.5) + 11
    const x = left + amount[2 * i] * span
    const goal = left + amount[2 * i + 1] * span
    const stops = [
      0,
      ...Array.from(
        new Set((custom ?? ranges ?? [limit * 0.5, limit * 0.8]).filter((v) => v > 0 && v < limit)),
      ).sort((a, b) => a - b),
      limit,
    ]
    const readout = chartValue(value, options)
    const diff = value - target
    items[i] = {
      label,
      x,
      y,
      disabled: false,
      rows: [
        { name: '实际', value: readout, color },
        { name: '目标', value: chartValue(target, options), color: targetColor },
        { name: '差额', value: (diff > 0 ? '+' : '') + chartValue(diff, options) },
      ],
    }
    return { i, y, x, goal, color, stops, label, readout }
  })
  return (
    <ChartFrame
      options={{ 'aria-label': '子弹图', ...options }}
      items={items}
      height={height}
      sizeRef={ref}
      hitTest={(_, y) => lines[Math.floor(y / row)]?.i ?? null}
    >
      {({ active }) => (
        <svg width={width} height={height} className="yuani-bullet" aria-hidden>
          {lines.map(({ i, y, x, goal, color, stops, label, readout }) => {
            const h = thick + 13,
              current = i === active
            const titleY = y - h / 2 - 10
            const valueWidth = showValues ? Math.min(textWidth(readout) * 1.25 + 14, span * 0.56) : 0
            return (
              <g key={i}>
                <rect
                  className="yb-focus"
                  x={0}
                  y={titleY - 16}
                  rx={9}
                  width={width}
                  height={h + 34}
                  fill={color}
                  opacity={current ? 0.055 : 0}
                />
                <text
                  y={titleY}
                  x={left}
                  fill="var(--yuani-text)"
                  fontSize={13}
                  fontWeight={current ? 680 : 540}
                >
                  {shorten(label, span - valueWidth)}
                </text>
                {showValues && (
                  <text
                    textAnchor="end"
                    x={left + span}
                    y={titleY}
                    fontSize={13}
                    fill="var(--yuani-text)"
                    fontWeight={650}
                  >
                    {shorten(readout, valueWidth * 0.85)}
                  </text>
                )}
                <svg
                  x={left}
                  y={y - h / 2}
                  width={span}
                  height={h}
                  style={{ borderRadius: 6, overflow: 'hidden' }}
                >
                  {stops.slice(1).map((v, j) => (
                    <rect
                      className="yb-band"
                      key={j}
                      x={span * normalize(stops[j])}
                      width={Math.max(0, span * (normalize(v) - normalize(stops[j])))}
                      height={h}
                      fill={
                        palette[
                          Math.min(palette.length - 1, Math.floor((j * palette.length) / (stops.length - 1)))
                        ]
                      }
                    />
                  ))}
                  {grid &&
                    ticks
                      .slice(1, -1)
                      .map(({ x }, j) => (
                        <path
                          key={j}
                          d={'M' + (x - left) + ' 0v' + h}
                          stroke="white"
                          strokeOpacity=".8"
                          strokeDasharray="2 2"
                        />
                      ))}
                </svg>
                <rect
                  className="yb-actual"
                  x={left}
                  y={y - thick / 2}
                  rx={thick / 3}
                  height={thick}
                  width={x - left}
                  fill={color}
                  opacity={active === null || current ? 1 : 0.74}
                />
                {showTarget && (
                  <g className="yb-target">
                    <path
                      d={'M' + goal + ' ' + (y - h / 2 - 2) + 'v' + (h + 4)}
                      stroke="white"
                      strokeWidth={5}
                      strokeLinecap="round"
                    />
                    <path
                      d={'M' + goal + ' ' + (y - h / 2 - 2) + 'v' + (h + 4)}
                      stroke={targetColor}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </g>
            )
          })}
          {showAxis &&
            ticks.map(({ x, text }, i) => (
              <text
                key={i}
                x={x}
                y={height - 6}
                textAnchor={i === 0 ? 'start' : i === steps ? 'end' : 'middle'}
                fill="var(--yuani-muted)"
                fontSize={11}
              >
                {shorten(text, (span / steps) * 0.8)}
              </text>
            ))}
        </svg>
      )}
    </ChartFrame>
  )
}
