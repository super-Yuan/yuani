import { useId, useRef } from 'react'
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
import {
  axis,
  bands,
  column,
  compactNumber,
  segments,
  shorten,
  strokePath,
  textWidth,
  type Band,
} from './cartesianGeometry.ts'

type Base = ChartOptions & {
  labels: readonly string[]
  series: readonly ChartSeries[]
  grid?: boolean
}
export type LineChartProps = Base & { smooth?: boolean; showPoints?: boolean; zeroBaseline?: boolean }
export type AreaChartProps = Base & { smooth?: boolean; showPoints?: boolean; stacked?: boolean }
export type BarChartProps = Base & {
  stacked?: boolean
  radius?: number
  showValues?: boolean
  horizontal?: boolean
  gap?: number
  maxBarWidth?: number
  /** Signed percentages of visible values. Enables stacking. */
  percent?: boolean
  onVisibilityChange?: (visible: readonly boolean[]) => void
}

export function LineChart(props: LineChartProps) {
  return <Cartesian {...props} type="line" />
}
export function AreaChart(props: AreaChartProps) {
  return <Cartesian {...props} type="area" />
}
export function BarChart(props: BarChartProps) {
  return <Cartesian {...props} type="bar" />
}

type CartesianProps = LineChartProps & AreaChartProps & BarChartProps & { type: 'line' | 'bar' | 'area' }
const names = { line: '折线图', bar: '柱状图', area: '面积图' }
function Cartesian({
  type,
  labels,
  series,
  smooth = true,
  grid = true,
  showPoints = type === 'line',
  zeroBaseline = false,
  stacked: stack = false,
  horizontal = false,
  percent = false,
  gap = 0.22,
  maxBarWidth = 52,
  onVisibilityChange,
  radius = 5,
  showValues = false,
  'aria-label': label = names[type],
  ...options
}: CartesianProps) {
  const id = useId()
  const { width, height: preferred, ref } = useChartSize(options.height)
  const palette = series.map((s, i) => ({
    name: s.name,
    color: s.color ?? chartColor(i),
    disabled: !s.values.some((v, index) => index < labels.length && Number.isFinite(v)),
  }))
  const { visible, legend } = useChartLegend(palette, options.legend, onVisibilityChange)
  const bar = type === 'bar',
    area = type === 'area',
    n = labels.length
  const stacked = stack || percent
  const domain = bands(series, n, visible, stacked, type !== 'line' || zeroBaseline, percent)
  const track = stacked ? 1 : Math.max(1, visible.filter(Boolean).length)
  const longest = labels.reduce((m, label) => Math.max(m, textWidth(label)), 0)
  const height =
    horizontal && !domain.empty
      ? Math.max(preferred, Math.min(1600, 34 + n * Math.max(26, track * (showValues ? 22 : 14))))
      : preferred
  // Draw in category/value coordinates. Only the final projection is
  // rotated, so text, pointer hit targets and tooltip anchors stay upright.
  const gutter = Math.max(20, Math.min(width * 0.38, longest + 13))
  const external = showValues && !percent
  const top = horizontal
    ? external && domain.high > 0
      ? Math.min(51, width * 0.18)
      : 10
    : external
      ? 22
      : 12
  const bottom = horizontal
    ? Math.max(top + 1, width - gutter - (external && domain.low < 0 ? Math.min(42, width * 0.14) : 0))
    : height - (external && domain.low < 0 ? 42 : 28)
  const { lines, y, origin } = axis(domain, top, bottom, percent)
  const left = horizontal
    ? 5
    : Math.min(width * 0.34, Math.max(18, ...lines.map((t) => textWidth(t.label))) + 10)
  const right = horizontal ? height - 26 : Math.max(left + 1, width - 10)
  const plot = right - left,
    slot = plot / Math.max(1, n)
  const x = (i: number) =>
    bar ? left + slot * (i + 0.5) : n < 2 ? left + plot / 2 : left + (i * plot) / (n - 1)
  // Keep a fixed origin for the initial reveal. On later changes, tween the
  // actual endpoints so re-scaling across zero doesn't make a bar jump.
  const extent = bottom - top
  const initial = useRef((origin - top) / extent).current
  const coord = (v: number) => (v - top) / extent - initial
  const position = (delta: number) => top + (initial + delta) * extent
  const coords = domain.rows.flatMap((row) =>
    row.flatMap((d) =>
      d ? [coord(y(d.end)), coord(stacked ? y(d.start) : origin)] : [coord(origin), coord(origin)],
    ),
  )
  const available = 1 - (Number.isFinite(gap) ? Math.min(0.8, Math.max(0, gap)) : 0.22)
  const lane = Math.min(
    (slot * available) / track,
    Number.isFinite(maxBarWidth) ? Math.max(1, maxBarWidth) : 52,
  )
  const barWidth = lane - (track === 1 ? 0 : Math.min(4, lane * 0.1))
  const lanes = bar
    ? series.flatMap((_, s) => {
        const offset = stacked ? 0 : visible.slice(0, s).filter(Boolean).length
        return [(lane * (offset + 0.5 - track * 0.5)) / slot, visible[s] ? barWidth / slot : 0]
      })
    : []
  const tween = useChartTween(coords, options.animated, ref)
  const columns = useChartTween(lanes, options.animated, ref)
  const layers = domain.rows.map((row, s) =>
    row.map((d, i): Band | null => {
      if (!d) return null
      const k = 2 * (s * n + i)
      return {
        x: x(i),
        y: position(tween[k] ?? coords[k]),
        bottom: position(tween[k + 1] ?? coords[k + 1]),
        index: i,
      }
    }),
  )
  // Round boundaries instead of segments so displayed shares still sum to 100%.
  const share = (a: number, b: number, precision = 10) =>
    (Math.round(b * precision) - Math.round(a * precision)) / precision + '%'
  const wholePercent =
    percent &&
    showValues &&
    labels.map((_, i) =>
      domain.rows.some((row) => {
        const d = row[i]
        if (!d || d.value === 0) return false
        const available = horizontal ? Math.abs(y(d.end) - y(d.start)) : barWidth
        return textWidth(share(d.start, d.end)) + 9 >= available
      }),
    )
  const items = labels.map((text, i) => {
    const anchor = Math.min(bottom, ...layers.map((points) => points[i]?.y ?? bottom))
    return {
      label: text,
      x: horizontal ? width - anchor : x(i),
      y: horizontal ? x(i) : anchor,
      disabled: bar && !domain.rows.some((row) => row[i]),
      rows: palette.flatMap(({ name, color }, s) => {
        const d = domain.rows[s][i]
        const value = d ? chartValue(d.value, options) + (percent ? ' · ' + share(d.start, d.end) : '') : '—'
        return visible[s] ? [{ name, color, value }] : []
      }),
    }
  })
  const span = horizontal ? 16 : Math.max(24, Math.min(90, longest)) + 8
  const rightInset = !horizontal && n > 1 ? Math.max(0, span / 2 - (width - x(n - 1))) : 0
  const stride = Math.ceil((span + rightInset) / (x(1) - x(0) || plot))
  const count = Math.min(n, Math.max(2, 1 + Math.floor((n - 1) / stride)))
  const ticks = Array.from({ length: count }, (_, j) =>
    count === 1 ? 0 : Math.round((j * (n - 1)) / (count - 1)),
  )
  const tickSpace = count <= 1 ? plot : Math.min(...ticks.slice(1).map((i, j) => x(i) - x(ticks[j])))

  const round = Number.isFinite(radius) ? Math.max(0, radius) : 5
  const baseline = domain.low <= 0 && domain.high >= 0
  const numberSpace = extent / Math.max(1, lines.length - 1)
  const tickWidth = lines.reduce((m, line) => Math.max(m, textWidth(line.label) + 9), 0)
  const numberStride = Math.max(1, Math.ceil(tickWidth / numberSpace))
  function hitTest(xp: number, yp: number) {
    const px = horizontal ? yp : xp
    if (px < left - 9 || px > right + 9 || !n) return null
    const fraction = (px - left) / plot
    return Math.max(0, Math.min(n - 1, bar ? Math.floor(fraction * n) : Math.round(fraction * (n - 1))))
  }
  return (
    <ChartFrame
      options={{ ...options, 'aria-label': label }}
      sizeRef={ref}
      height={height}
      items={items}
      hitTest={hitTest}
      legend={legend}
      empty={domain.empty}
    >
      {({ active }) => (
        <svg
          width={width}
          height={height}
          aria-hidden
          className="yuani-cartesian"
          data-type={type}
          data-orientation={bar ? (horizontal ? 'horizontal' : 'vertical') : undefined}
          data-animated={options.animated !== false || undefined}
        >
          {lines.map(({ y, label, number }, i) => (
            <g key={i}>
              {horizontal ? (
                (i === 0 ||
                  i === lines.length - 1 ||
                  (i % numberStride === 0 && i + numberStride <= lines.length - 1)) && (
                  <text
                    x={Math.max(textWidth(label) / 2, Math.min(width - textWidth(label) / 2, width - y))}
                    y={height - 6}
                    textAnchor="middle"
                  >
                    {label}
                  </text>
                )
              ) : (
                <text x={left - 8} y={y + 4} textAnchor="end">
                  {shorten(label, left - 8)}
                </text>
              )}
              {(grid || number === 0 || i === 0) && (
                <line
                  x1={horizontal ? width - y : left}
                  x2={horizontal ? width - y : right}
                  y1={horizontal ? left : y}
                  y2={horizontal ? right : y}
                  className="yc-grid"
                  data-zero={(bar && !number) || undefined}
                  strokeDasharray={(!number && baseline) || i === 0 ? 'none' : '3 4'}
                />
              )}
            </g>
          ))}
          {ticks.map((i) => {
            const text = shorten(labels[i], horizontal ? gutter - 10 : Math.max(12, tickSpace - 8))
            const half = textWidth(text) / 2
            return (
              <text
                x={horizontal ? gutter - 9 : Math.max(half, Math.min(width - half, x(i)))}
                y={horizontal ? x(i) + 4 : height - 6}
                textAnchor={horizontal ? 'end' : 'middle'}
                key={i}
                className={active === i ? 'yc-chosen' : undefined}
              >
                {text}
              </text>
            )
          })}
          {active !== null &&
            (bar ? (
              <rect
                className="yc-highlight"
                x={horizontal ? 0 : x(active) - slot * 0.49}
                y={horizontal ? x(active) - slot * 0.49 : top - 5}
                width={horizontal ? width : slot * 0.98}
                height={horizontal ? slot * 0.98 : bottom - top + 10}
                rx={6}
              />
            ) : (
              <line
                className="yc-track"
                x1={x(active)}
                x2={x(active)}
                y1={top}
                y2={bottom}
                strokeDasharray="4 4"
              />
            ))}
          {layers.map((points, s) => {
            if (!visible[s]) return null
            const color = palette[s].color
            if (bar) {
              const offset = slot * columns[s * 2]
              const currentWidth = slot * columns[s * 2 + 1]
              return (
                <g key={String(horizontal) + s} fill={color} color={color} className="yc-bars">
                  {points.map((p, i) => {
                    if (!p) return null
                    const sample = domain.rows[s][i]!
                    const negative = sample.value < 0
                    const zero = sample.value === 0
                    const last =
                      !stacked ||
                      (zero
                        ? !domain.rows.some((row, j) => row[i] && (row[i]!.value !== 0 || j < s))
                        : !domain.rows
                            .slice(s + 1)
                            .some((row) => (negative ? (row[i]?.value ?? 0) < 0 : (row[i]?.value ?? 0) > 0)))
                    const cx = p.x + offset
                    const number = stacked ? sample.end * domain.scale : sample.value
                    const segmentSize = Math.abs(p.y - p.bottom)
                    const text = percent
                      ? share(sample.start, sample.end, wholePercent && wholePercent[i] ? 1 : 10)
                      : options.formatValue && Number.isFinite(number)
                        ? options.formatValue(number)
                        : compactNumber(number)
                    const tw = textWidth(text)
                    const inner = percent && segmentSize > (horizontal ? tw + 9 : 17)
                    const end = width - p.y
                    const fits = percent
                      ? inner && currentWidth > (horizontal ? 15 : tw + 6)
                      : last &&
                        (horizontal
                          ? (negative ? end - gutter : width - end) > tw + 5 && lane >= 15
                          : tw < (track === 1 ? slot : lane) - 3)
                    return (
                      <g
                        key={i}
                        className="yc-column"
                        data-dim={(active !== null && active !== i) || undefined}
                      >
                        <path
                          transform={horizontal ? 'matrix(0 1 -1 0 ' + width + ' 0)' : undefined}
                          d={column(cx - currentWidth / 2, currentWidth, p.bottom, p.y, last ? round : 0)}
                        />
                        {showValues && fits && (
                          <text
                            className={inner ? 'yc-share' : 'yc-value'}
                            x={
                              horizontal
                                ? inner
                                  ? width - (p.y + p.bottom) / 2
                                  : end + (negative ? -5 : 5)
                                : cx
                            }
                            y={
                              horizontal
                                ? cx + 4
                                : inner
                                  ? (p.y + p.bottom) / 2 + 4
                                  : p.y + (negative ? 15 : -7)
                            }
                            textAnchor={horizontal && !inner ? (negative ? 'end' : 'start') : 'middle'}
                          >
                            {text}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            }
            const key = id + '-' + s
            return (
              <g key={s}>
                {area && (
                  <defs>
                    <linearGradient id={key} x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor={color} stopOpacity={stacked ? 0.54 : 0.36} />
                      <stop offset="1" stopColor={color} stopOpacity={stacked ? 0.22 : 0.045} />
                    </linearGradient>
                  </defs>
                )}
                {segments(points).map((run) => {
                  const d = strokePath(run, smooth)
                  return (
                    <g key={run[0].index}>
                      {area && (
                        <path
                          d={d + 'L' + strokePath(run, smooth, true).slice(1) + 'Z'}
                          fill={'url(#' + key + ')'}
                        />
                      )}
                      <path
                        key={String(smooth)}
                        className="yc-curve"
                        d={d}
                        stroke={color}
                        pathLength={1}
                        strokeWidth={2.5}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {run.map(({ x, y, index }) =>
                        run.length === 1 || (showPoints && slot > 11) || active === index ? (
                          <circle
                            key={index}
                            cx={x}
                            cy={y}
                            r={active === index ? 4.4 : 3}
                            stroke={color}
                            strokeWidth={2}
                            fill="var(--yuani-surface)"
                          />
                        ) : null,
                      )}
                    </g>
                  )
                })}
              </g>
            )
          })}
          {!bar &&
            active !== null &&
            layers.map((points, s) => {
              const p = points[active]
              return p ? (
                <circle
                  key={s}
                  cx={p.x}
                  cy={p.y}
                  r={10}
                  fill={palette[s].color}
                  opacity={0.16}
                  className="yc-halo"
                />
              ) : null
            })}
        </svg>
      )}
    </ChartFrame>
  )
}
