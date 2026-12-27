import { useMemo } from 'react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartTween,
  type ChartItem,
  type ChartOptions,
} from './ChartFrame.tsx'
import { shorten } from './cartesianGeometry.ts'
import { averages, rangeAxes, summarize, validCandle, type BoxSample, type Candle } from './rangeGeometry.ts'

export type { BoxSample, Candle } from './rangeGeometry.ts'

type Settings = Omit<ChartOptions, 'legend'> & { grid?: boolean }
export type BoxPlotChartProps = Settings & {
  data: readonly BoxSample[]
  /** IQR stops at the outermost samples inside Q1/Q3 ± 1.5 IQR. Range uses min/max. */
  whiskers?: 'iqr' | 'range'
  showMean?: boolean
  showOutliers?: boolean
  color?: string
}
export type CandlestickChartProps = Settings & {
  data: readonly Candle[]
  showVolume?: boolean
  /** Number of consecutive closing observations in the simple moving average, at least two. */
  movingAverage?: number
  /** Draw rising candles with a hollow body. */
  hollow?: boolean
  upColor?: string
  downColor?: string
}

type Mark = {
  color: string
  low: number
  high: number
  from: number
  to: number
  focus: number
  average?: number
  outliers?: number[]
  volume?: number
  hollow?: boolean
  rows: ChartItem['rows']
}

export function BoxPlotChart({
  data,
  whiskers = 'iqr',
  showMean = false,
  showOutliers = true,
  color = chartColor(0),
  ...options
}: BoxPlotChartProps) {
  const stats = useMemo(() => data.map((group) => summarize(group.values, whiskers)), [data, whiskers])
  const format = (v: number) => chartValue(v, options)
  const marks = stats.map((s, i): Mark | null => {
    if (!s) return null
    const { low, high, q1, q3, median, mean, outliers } = s
    const tint = data[i].color ?? color
    const rows: ChartItem['rows'] = [
      { name: '上须', value: format(high) },
      { name: '上四分位', value: format(q3) },
      { name: '中位数', value: format(median), color: tint },
      { name: '下四分位', value: format(q1) },
      { name: '下须', value: format(low) },
    ]
    if (showMean) rows.push({ name: '均值', value: format(mean) })
    if (showOutliers && outliers.length)
      rows.push({
        name: '离群值',
        value: outliers.length <= 2 ? outliers.map(format).join('、') : outliers.length + ' 个',
      })
    return {
      low,
      high,
      from: q1,
      to: q3,
      focus: median,
      average: showMean ? mean : undefined,
      outliers: showOutliers ? outliers : [],
      color: tint,
      rows,
    }
  })
  return (
    <RangeChart
      kind="box"
      labels={data.map((d) => d.label)}
      options={{ 'aria-label': '箱线图', ...options }}
      marks={marks}
    />
  )
}

export function CandlestickChart({
  data,
  showVolume = false,
  movingAverage = 0,
  hollow = false,
  upColor = 'var(--yuani-danger)',
  downColor = 'var(--yuani-chart-2)',
  ...options
}: CandlestickChartProps) {
  const valid = data.map((d) => (validCandle(d) ? d : null))
  const means = averages(valid, movingAverage)
  const format = (v: number) => chartValue(v, options)
  const marks = valid.map((d, i): Mark | null => {
    if (!d) return null
    const { open, high, low, close } = d
    const color = close === open ? 'var(--yuani-muted)' : close > open ? upColor : downColor
    const average = means[i] ?? undefined
    const volume =
      showVolume && d.volume !== undefined && Number.isFinite(d.volume) && d.volume >= 0
        ? d.volume
        : undefined
    const rows: ChartItem['rows'] = [
      { name: '开盘', value: format(open) },
      { name: '最高', value: format(high) },
      { name: '最低', value: format(low) },
      { name: '收盘', value: format(close), color },
    ]
    if (volume !== undefined) rows.push({ name: '成交量', value: chartValue(volume, {}) })
    if (average !== undefined)
      rows.push({ name: 'MA' + movingAverage, value: format(average), color: chartColor(2) })
    return {
      low,
      high,
      from: open,
      to: close,
      focus: close,
      color,
      average,
      volume,
      hollow: hollow && close > open,
      rows,
    }
  })
  return (
    <RangeChart
      kind="candle"
      labels={data.map((d) => d.label)}
      options={{ 'aria-label': 'K 线图', ...options }}
      marks={marks}
    />
  )
}

type RangeProps = { kind: 'candle' | 'box'; marks: (Mark | null)[]; labels: string[]; options: Settings }
function RangeChart({ kind, marks, labels, options }: RangeProps) {
  const { ref, width, height } = useChartSize(options.height)
  const box = kind === 'box'
  const maxVolume = marks.reduce((max, m) => Math.max(max, m?.volume ?? 0), 0)
  const volume = marks.some((m) => m?.volume !== undefined)
  const extrema = marks.flatMap((m) =>
    m ? [m.low, m.high, m.average ?? m.focus, ...(m.outliers ?? [])] : [],
  )
  const { top, bottom, floor, volumeHeight, left, right, x, y, slot, ticks, lines } = rangeAxes(
    width,
    height,
    labels,
    extrema,
    volume,
  )
  const w = Math.min(box ? 54 : 32, slot * 0.56)
  const rise = (v: number) => floor - y(v)
  // Use a fixed stride for each mark. A different number of outliers does not
  // shift the corresponding positions of the remaining candles or boxes.
  const coordinates = marks.flatMap((m) =>
    m
      ? [
          rise(m.low),
          rise(m.high),
          rise(m.from),
          rise(m.to),
          rise(m.focus),
          rise(m.average ?? m.focus),
          ((m.volume ?? 0) / (maxVolume || 1)) * volumeHeight,
        ]
      : [0, 0, 0, 0, 0, 0, 0],
  )
  const tween = useChartTween(coordinates, options.animated, ref)
  const outliers = marks.flatMap((m, i) =>
    (m?.outliers ?? []).map((value) => ({ i, value, color: m!.color })),
  )
  const dots = useChartTween(
    outliers.map((p) => rise(p.value)),
    options.animated,
    ref,
  )
  const yAt = (i: number, offset: number) => floor - tween[i * 7 + offset]
  const items: ChartItem[] = marks.map((m, i) => ({
    x: x(i),
    y: yAt(i, 4),
    label: labels[i],
    disabled: !m,
    rows: m?.rows ?? [],
  }))
  const hitTest = (px: number) =>
    px < left || px > right ? null : Math.min(labels.length - 1, Math.floor((px - left) / slot))
  const averageLine = box
    ? ''
    : marks
        .map((m, i) => {
          if (m?.average === undefined) return ''
          return (marks[i - 1]?.average === undefined ? 'M' : 'L') + x(i) + ' ' + yAt(i, 5)
        })
        .join('')
  return (
    <ChartFrame
      options={{
        ...options,
        className: [options.className, 'yuani-range', height < 196 ? 'yr-compact' : '']
          .filter(Boolean)
          .join(' '),
      }}
      sizeRef={ref}
      height={height}
      items={items}
      hitTest={hitTest}
      empty={!extrema.length}
    >
      {({ active }) => (
        <svg width={width} height={height} aria-hidden data-kind={kind}>
          <g className="yr-scale" textAnchor="end">
            {lines.map((t, j) => (
              <g key={j}>
                <text x={left - 7} y={t.y + 4}>
                  {shorten(t.label, left - 7)}
                </text>
                {(options.grid !== false || !t.number) && (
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
            {volume && (
              <>
                <line x1={left} x2={right} y1={bottom + 8} y2={bottom + 8} stroke="var(--yuani-border)" />
                <text x={left - 7} y={floor - volumeHeight / 2 + 4}>
                  量
                </text>
              </>
            )}
          </g>
          {active !== null && (
            <g>
              <rect
                className="yr-lane"
                x={x(active) - slot * 0.46}
                y={top - 6}
                rx={Math.min(7, slot * 0.12)}
                width={slot * 0.92}
                height={floor - top + 12}
                fill={marks[active]!.color}
                fillOpacity={0.08}
              />
              <line
                x1={left}
                x2={right}
                y1={items[active].y}
                y2={items[active].y}
                stroke={marks[active]!.color}
                strokeOpacity=".55"
                strokeDasharray="4 4"
              />
            </g>
          )}
          {marks.map((m, i) => {
            if (!m) return null
            const cx = x(i),
              lo = yAt(i, 0),
              hi = yAt(i, 1),
              from = yAt(i, 2),
              to = yAt(i, 3),
              mid = yAt(i, 4),
              mean = yAt(i, 5)
            const a = Math.min(from, to),
              b = Math.max(from, to)
            const line = Math.min(1.55, slot * 0.18)
            const cap = w * 0.31
            const amount = tween[i * 7 + 6]
            const radius = Math.min(3, w * 0.18)
            return (
              <g
                key={i}
                className={box ? 'yr-box' : 'yr-candle'}
                data-active={active === i}
                data-dim={active !== null && active !== i}
                stroke={m.color}
                fill={m.color}
                strokeWidth={line}
              >
                <path
                  d={'M' + cx + ' ' + hi + 'V' + a + 'M' + cx + ' ' + b + 'V' + lo}
                  strokeLinecap="round"
                />
                {box && (
                  <path
                    d={`M${cx - cap} ${hi}h${2 * cap}M${cx - cap} ${lo}h${2 * cap}`}
                    strokeLinecap="round"
                  />
                )}
                <rect
                  x={cx - w / 2}
                  y={a}
                  width={w}
                  height={Math.max(0.65, b - a)}
                  rx={box ? Math.min(4, w * 0.12) : Math.min(1.6, w * 0.12)}
                  fillOpacity={box ? (active === i ? 0.25 : 0.14) : m.hollow ? 0 : 1}
                />
                {box && <line x1={cx - w / 2} x2={cx + w / 2} y1={mid} y2={mid} strokeWidth={line * 1.65} />}
                {box && m.average !== undefined && (
                  <rect
                    className="yr-mean"
                    x={cx - radius}
                    y={mean - radius}
                    width={2 * radius}
                    height={2 * radius}
                    transform={`rotate(45 ${cx} ${mean})`}
                    fill="var(--yuani-surface)"
                  />
                )}
                {m.volume !== undefined && (
                  <rect
                    className="yr-volume"
                    x={cx - w / 2}
                    y={floor - amount}
                    width={w}
                    height={amount}
                    rx={Math.min(2, w * 0.16)}
                    stroke="none"
                    fillOpacity=".56"
                  />
                )}
              </g>
            )
          })}
          {outliers.map((p, j) => (
            <circle
              className="yr-outlier"
              key={j}
              cx={x(p.i)}
              cy={floor - dots[j]}
              r={Math.min(3.1, slot * 0.17)}
              stroke={p.color}
              strokeWidth={1.5}
              fill="var(--yuani-surface)"
            />
          ))}
          {averageLine && (
            <g stroke={chartColor(2)} fill="none">
              <path
                className="yr-average"
                d={averageLine}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
              />
              {marks.map(
                (m, i) =>
                  m?.average !== undefined &&
                  (active === i ||
                    (marks[i - 1]?.average === undefined && marks[i + 1]?.average === undefined)) && (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={yAt(i, 5)}
                      r={3}
                      fill="var(--yuani-surface)"
                      strokeWidth={1.8}
                    />
                  ),
              )}
            </g>
          )}
          <g className="yr-scale" textAnchor="middle">
            {ticks.map((t) => (
              <text x={t.x} y={height - 6} key={t.i} data-active={active === t.i}>
                {t.label}
              </text>
            ))}
          </g>
        </svg>
      )}
    </ChartFrame>
  )
}
