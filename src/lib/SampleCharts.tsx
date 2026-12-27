import { useId, useMemo, useState } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartTween,
  type ChartItem,
  type ChartOptions,
} from './ChartFrame.tsx'
import { rangeAxes, type BoxSample } from './rangeGeometry.ts'
import { densitySteps, distributions, heatColor } from './sampleGeometry.ts'
import { compactNumber, shorten, textWidth } from './cartesianGeometry.ts'
import { parse, dayMs, iso } from './calendar.tsx'

export type ViolinChartProps = Omit<ChartOptions, 'legend'> & {
  data: readonly BoxSample[]
  /** Gaussian bandwidth in data units. Omit for an automatic estimate per group. */
  bandwidth?: number
  scale?: 'width' | 'area'
  showQuartiles?: boolean
  showMean?: boolean
  /** Display up to 160 observations per group without downsampling the KDE. */
  showPoints?: boolean
  grid?: boolean
  color?: string
}

export function ViolinChart({
  data,
  bandwidth,
  scale = 'width',
  showQuartiles = true,
  showMean = false,
  showPoints = false,
  grid = true,
  color,
  ...options
}: ViolinChartProps) {
  const { ref, width, height } = useChartSize(options.height)
  const id = useId()
  const groups = useMemo(() => distributions(data, bandwidth), [data, bandwidth])
  const extrema = groups.flatMap((g) => (g ? [g.low, g.high] : []))
  const { left, right, top, floor, x, y, ticks, lines, slot } = rangeAxes(
    width,
    height,
    data.map((d) => d.label),
    extrema,
    false,
  )
  const tint = (i: number) => data[i].color ?? color ?? chartColor(i)
  const peak = groups.reduce((m, g) => Math.max(m, g?.peak ?? 0), 0)
  const half = Math.min(slot * 0.386, 62)
  const step = densitySteps + 1
  const rise = (v: number) => floor - y(v)
  // Fixed-length profiles can morph between datasets of different sample sizes.
  const profiles = useChartTween(
    groups.flatMap((g) =>
      g
        ? g.density.map((v) => (v / ((scale === 'area' ? peak : g.peak) || 1)) * half)
        : Array<number>(step).fill(0),
    ),
    options.animated,
    ref,
  )
  const positions = useChartTween(
    groups.flatMap((g) =>
      g
        ? [
            g.low,
            g.high,
            g.stats.low,
            g.stats.high,
            g.stats.q1,
            g.stats.q3,
            g.stats.median,
            g.stats.mean,
          ].map(rise)
        : Array<number>(8).fill(0),
    ),
    options.animated,
    ref,
  )
  const samples = showPoints ? groups.flatMap((g, i) => g?.dots.map((dot) => ({ ...dot, i })) ?? []) : []
  const dots = useChartTween(
    samples.map((p) => rise(p.value)),
    options.animated,
    ref,
  )
  const at = (i: number, j: number) => floor - positions[8 * i + j]
  const format = (v: number) => chartValue(v, options)
  const items: ChartItem[] = groups.map((g, i) => ({
    label: data[i].label,
    x: x(i),
    y: at(i, 6),
    disabled: !g,
    rows: g
      ? [
          { name: '样本数', value: String(g.n) },
          { name: '上四分位', value: format(g.stats.q3) },
          { name: '中位数', value: format(g.stats.median), color: tint(i) },
          { name: '下四分位', value: format(g.stats.q1) },
          ...(showMean ? [{ name: '均值', value: format(g.stats.mean) }] : []),
          { name: '带宽', value: format(g.bandwidth) },
        ]
      : [],
  }))
  const optionsClass = [options.className, 'yuani-violin', height < 192 ? 'yv-compact' : '']
    .filter(Boolean)
    .join(' ')
  return (
    <ChartFrame
      options={{ 'aria-label': '小提琴图', ...options, className: optionsClass }}
      sizeRef={ref}
      height={height}
      items={items}
      empty={!extrema.length}
      hitTest={(px) =>
        px < left || px > right ? null : Math.min(groups.length - 1, Math.floor((px - left) / slot))
      }
    >
      {({ active }) => (
        <svg width={width} height={height} aria-hidden>
          <g fontSize={11} fill="var(--yuani-muted)">
            {lines.map((t, j) => (
              <g key={j}>
                <text textAnchor="end" x={left - 7} y={t.y + 4}>
                  {shorten(t.label, left - 7)}
                </text>
                {(grid || !t.number) && (
                  <line
                    x1={left}
                    x2={right}
                    y1={t.y}
                    y2={t.y}
                    stroke="var(--yuani-border)"
                    strokeDasharray={t.number ? '3 4' : undefined}
                  />
                )}
              </g>
            ))}
            {ticks.map((t) => (
              <text
                key={t.i}
                textAnchor="middle"
                x={t.x}
                y={height - 6}
                fill={active === t.i ? tint(t.i) : undefined}
                fontWeight={active === t.i ? 650 : 450}
              >
                {t.label}
              </text>
            ))}
          </g>
          {active !== null && (
            <rect
              className="yv-lane"
              x={x(active) - slot * 0.465}
              y={top - 6}
              width={slot * 0.93}
              height={floor - top + 12}
              rx={Math.min(9, slot * 0.12)}
              fill={tint(active)}
              fillOpacity=".065"
            />
          )}
          {groups.map((g, i) => {
            if (!g) return null
            const key = id + '-' + i,
              accent = tint(i),
              selected = active === i
            const widths = profiles.slice(step * i, step * (i + 1))
            const py = (j: number) => at(i, 0) + ((at(i, 1) - at(i, 0)) * j) / densitySteps
            const rightEdge = widths.map((w, j) => w.toFixed(2) + ',' + py(j).toFixed(2))
            const leftEdge = widths.map((w, j) => (-w).toFixed(2) + ',' + py(j).toFixed(2)).reverse()
            const body = 'M' + rightEdge.join('L') + 'L' + leftEdge.join('L') + 'Z'
            return (
              <g
                key={i}
                transform={'translate(' + x(i) + ' 0)'}
                opacity={active === null || selected ? 1 : 0.73}
                className="yv-group"
              >
                <defs>
                  <linearGradient id={key} x2="0" y2="1">
                    <stop stopColor={accent} stopOpacity=".25" />
                    <stop offset=".48" stopColor={accent} stopOpacity=".85" />
                    <stop offset="1" stopColor={accent} stopOpacity=".32" />
                  </linearGradient>
                </defs>
                <path
                  d={body}
                  className="yv-density"
                  fill={'url(#' + key + ')'}
                  fillOpacity={selected ? 0.95 : 0.75}
                  stroke={accent}
                  strokeWidth={selected ? 2 : 1.35}
                  strokeLinejoin="round"
                />
                {showQuartiles && (
                  <g className="yv-quartiles">
                    <path
                      d={'M0 ' + at(i, 2) + 'V' + at(i, 3)}
                      stroke="var(--yuani-text)"
                      strokeOpacity=".6"
                      strokeWidth={1.2}
                    />
                    <path
                      d={'M0 ' + at(i, 4) + 'V' + at(i, 5)}
                      stroke="var(--yuani-text)"
                      strokeWidth={Math.min(5, slot * 0.12)}
                      strokeLinecap="round"
                    />
                    <circle
                      cy={at(i, 6)}
                      r={Math.min(4.2, slot * 0.12)}
                      fill="white"
                      stroke="var(--yuani-text)"
                      strokeWidth={1.6}
                    />
                  </g>
                )}
                {showMean && (
                  <path
                    className="yv-mean"
                    d={'M' + -half * 0.65 + ' ' + at(i, 7) + 'h' + half * 1.3}
                    stroke="var(--yuani-text)"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )
          })}
          {samples.map(({ i, step: j, offset }, k) => {
            const w = profiles[step * i + Math.min(densitySteps, Math.max(0, Math.round(j)))]
            const jitter =
              showQuartiles && Math.abs(offset * w) < 5 ? (offset < 0 ? -1 : 1) * Math.min(5, w) : offset * w
            return (
              <circle
                key={k}
                className="yv-sample"
                cx={x(i) + jitter}
                cy={floor - dots[k]}
                r={Math.min(2.55, slot * 0.056)}
                fill={tint(i)}
                stroke="var(--yuani-surface)"
                strokeWidth=".9"
                opacity={active === null || i === active ? 0.92 : 0.65}
              />
            )
          })}
        </svg>
      )}
    </ChartFrame>
  )
}
export type CalendarDatum = { date: string; value: number }
export type CalendarHeatmapProps = ChartOptions & {
  data: readonly CalendarDatum[]
  /** Gregorian YYYY-MM. Defaults to the month of the first valid datum. */
  month?: string
  weekStart?: 0 | 1
  min?: number
  max?: number
  colors?: readonly string[]
  gap?: number
  radius?: number
  showValues?: boolean
  showHeader?: boolean
}
const days = ['日', '一', '二', '三', '四', '五', '六']
const ramp = ['#edf7fb', '#92e0da', '#38b4b8', '#2079a7', '#253c83']

// Date arithmetic stays in UTC. Resolve duplicates before deriving the color
// domain so replaced observations cannot silently influence the legend.
function monthGrid(data: readonly CalendarDatum[], month: string | undefined) {
  const map = new Map<number, number>()
  let base = month
  data.forEach(({ date, value }, i) => {
    const day = parse(date)
    if (day === undefined || !Number.isFinite(value)) return
    base ??= date.slice(0, 7)
    if (base === date.slice(0, 7)) map.set(day, i)
  })
  const first = parse(base + '-01')
  if (first === undefined) return { dates: [], weekday: 0, heading: '' }
  const date = new Date(first * dayMs)
  const weekday = date.getUTCDay()
  const heading = date.getUTCFullYear() + ' 年 ' + (date.getUTCMonth() + 1) + ' 月'
  date.setUTCMonth(date.getUTCMonth() + 1, 0)
  const dates = Array.from({ length: date.getUTCDate() }, (_, i) => ({
    key: iso(first + i),
    source: map.get(first + i),
  }))
  return { dates, weekday, heading }
}

export function CalendarHeatmap({
  data,
  month,
  weekStart = 1,
  min,
  max,
  colors = ramp,
  gap = 4,
  radius = 6,
  showValues = false,
  showHeader = true,
  ...options
}: CalendarHeatmapProps) {
  const { ref, width, height } = useChartSize(options.height)
  const { dates, heading, weekday } = useMemo(() => monthGrid(data, month), [data, month])
  const [local, pick] = useState<number | null>(options.defaultSelected ?? null)
  const chosen = options.selected === undefined ? local : options.selected
  const selected = dates.findIndex((day) => day.source === chosen)
  const values = dates.flatMap((d) => (d.source === undefined ? [] : [data[d.source].value]))
  const low = Number.isFinite(min) ? min! : Math.min(...values)
  const high = Number.isFinite(max) ? max! : Math.max(...values)
  const palette = colors.length >= 2 ? colors : ramp
  const start = weekStart === 0 ? 0 : 1
  const offset = (weekday - start + 7) % 7
  const header = showHeader && height >= 174
  const top = header ? 54 : 24
  const cols = 7,
    rows = Math.max(1, Math.ceil((dates.length + offset) / cols))
  const w = Math.max(1, width - 6) / cols,
    h = (height - top - 3) / rows
  const inset = Math.min(w * 0.35, h * 0.35, Number.isFinite(gap) ? Math.max(0, gap) : 4)
  const cw = w - inset,
    ch = h - inset
  const r = Math.min(cw * 0.5, ch * 0.5, Number.isFinite(radius) ? Math.max(0, radius) : 6)
  const items = dates.map(({ key, source }, i) => {
    const col = (i + offset) % 7,
      row = Math.floor((i + offset) / 7)
    const x = 3 + (col + 0.5) * w,
      y = top + (row + 0.5) * h
    const label = key + ' · 周' + days[(col + start) % 7]
    if (source === undefined)
      return {
        x,
        y,
        col,
        row,
        label,
        disabled: true,
        fill: 'var(--yuani-canvas)',
        ink: 'var(--yuani-muted)',
        text: '',
        outline: false,
        rows: [],
      }
    const value = data[source].value
    const span = high - low
    const amount =
      low === high
        ? 0.5
        : Number.isFinite(span)
          ? (value - low) / span
          : (value / 2 - low / 2) / (high / 2 - low / 2)
    const swatch = heatColor(palette, amount)
    return {
      x,
      y,
      col,
      row,
      label,
      disabled: false,
      ...swatch,
      text: options.formatValue ? chartValue(value, options) : compactNumber(value),
      rows: [{ name: '数值', value: chartValue(value, options), color: swatch.fill }],
    }
  })
  const legend = options.legend !== false && (
    <div className="ych-legend">
      <span>{chartValue(low, options)}</span>
      <i
        style={{
          background:
            low === high
              ? heatColor(palette, 0.5).fill
              : 'linear-gradient(to right,' + palette.join(',') + ')',
        }}
      />
      {low !== high && <span>{chartValue(high, options)}</span>}
      {values.length < dates.length && <span className="ych-missing">缺测</span>}
    </div>
  )
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      items={items}
      columns={7}
      options={{
        'aria-label': '日历热力图',
        ...options,
        selected: selected < 0 ? null : selected,
        onSelect: (index) => {
          const source = dates[index]?.source
          if (source === undefined) return
          if (options.selected === undefined) pick(source)
          options.onSelect?.(source)
        },
      }}
      legend={legend}
      empty={!values.length || low > high}
      hitTest={(x, y) => {
        const col = Math.floor((x - 3) / w),
          row = Math.floor((y - top) / h)
        const index = col + row * 7 - offset
        return col < 0 || col >= 7 || index < 0 || index >= dates.length ? null : index
      }}
    >
      {({ active }) => (
        <svg className="yuani-calendar-heat" width={width} height={height} aria-hidden>
          {header && (
            <g fill="var(--yuani-text)">
              <text x={4} y={17} fontSize={14} fontWeight="650">
                {heading}
              </text>
              {width >= 206 && (
                <text x={width - 4} y={16} textAnchor="end" fontSize={12} fill="var(--yuani-muted)">
                  {values.length} / {dates.length} 天有记录
                </text>
              )}
            </g>
          )}
          <g textAnchor="middle" fontSize={11}>
            {days.map((_, i) => (
              <text
                key={i}
                x={3 + (i + 0.5) * w}
                y={top - 9}
                fill={
                  active !== null && items[active].col === i ? 'var(--yuani-primary)' : 'var(--yuani-muted)'
                }
              >
                {(w > 42 ? '周' : '') + days[(i + start) % 7]}
              </text>
            ))}
          </g>
          {items.map(({ x, y, col, row, disabled, fill, ink, outline, text }, i) => {
            const inline = cw >= 52 && textWidth(text) + 30 < cw
            const stacked = !inline && ch >= 31 && textWidth(text) + 4 < cw
            const show = showValues && !disabled && (stacked || inline)
            return (
              <g
                key={dates[i].key}
                className="ych-day"
                style={{ animationDelay: Math.min(240, (col + row) * 20) + 'ms' }}
              >
                <rect
                  x={x - cw / 2}
                  y={y - ch / 2}
                  width={cw}
                  height={ch}
                  rx={r}
                  className="ych-cell"
                  fill={fill}
                  stroke={disabled ? 'var(--yuani-control-border)' : undefined}
                  strokeDasharray={disabled ? '2 3' : undefined}
                />
                {cw > 16 && ch > 11 && (
                  <g
                    fill={ink}
                    stroke={outline ? '#fff' : undefined}
                    strokeWidth={outline ? 3 : 0}
                    paintOrder="stroke"
                    textAnchor="middle"
                  >
                    <text
                      x={show && inline ? x - cw / 2 + 13 : x}
                      y={show && stacked ? y - 3 : y + 4}
                      fontSize={show || ch < 17 ? 10 : 12}
                      fontWeight={active === i ? 700 : 540}
                    >
                      {i + 1}
                    </text>
                    {show && (
                      <text
                        x={inline ? x + 10 : x}
                        y={stacked ? y + 10 : y + 4}
                        fontSize={stacked ? 11 : 13}
                        fontWeight="690"
                      >
                        {text}
                      </text>
                    )}
                  </g>
                )}
              </g>
            )
          })}
          {active !== null && (
            <g className="ych-focus">
              {['var(--yuani-surface)', 'var(--yuani-text)'].map((stroke, j) => (
                <rect
                  key={j}
                  x={items[active].x - cw / 2}
                  y={items[active].y - ch / 2}
                  width={cw}
                  height={ch}
                  rx={r}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={j ? 1.9 : 4.7}
                />
              ))}
            </g>
          )}
        </svg>
      )}
    </ChartFrame>
  )
}
