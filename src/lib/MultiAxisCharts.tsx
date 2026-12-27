import { useId, useRef } from 'react'
import {
  ChartFrame,
  useChartTween,
  useChartSize,
  useChartLegend,
  chartColor,
  chartValue,
  type ChartSeries,
  type ChartOptions,
} from './ChartFrame.tsx'
import { column, segments, shorten, strokePath, textWidth } from './cartesianGeometry.ts'
import {
  dualScale,
  nearestLine,
  parallelScale,
  type ParallelAxis,
  type ParallelRecord,
} from './multiAxisGeometry.ts'
export type { ParallelAxis, ParallelRecord } from './multiAxisGeometry.ts'

type Kind = 'bar' | 'line'
export type DualAxisChartProps = ChartOptions & {
  labels: readonly string[]
  left: ChartSeries
  right: ChartSeries
  leftType?: Kind
  rightType?: Kind
  leftUnit?: string
  rightUnit?: string
  formatRight?: (value: number) => string
  grid?: boolean
  smooth?: boolean
  showPoints?: boolean
  rightZero?: boolean
}

export function DualAxisChart({
  labels,
  left,
  right,
  leftType = 'bar',
  rightType = 'line',
  leftUnit,
  rightUnit = '',
  formatRight,
  grid = true,
  smooth = true,
  showPoints = true,
  rightZero = false,
  ...options
}: DualAxisChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const id = useId()
  const n = labels.length
  const kinds = [leftType, rightType]
  const axes = [left, right].map((series, i) => {
    const unit = i === 0 ? (leftUnit ?? options.unit ?? '') : rightUnit
    const scale = dualScale(series, n, kinds[i] === 'bar' || (i === 1 && rightZero), height, width)
    const color = series.color ?? chartColor(i)
    return { ...scale, name: series.name, unit, color, disabled: scale.empty, side: i === 0 ? '左' : '右', i }
  })
  const { visible, legend } = useChartLegend(
    axes.map((a) => ({ ...a, value: a.side + '轴' })),
    options.legend,
  )
  const start = visible[0] ? axes[0].margin : 7
  const end = width - (visible[1] ? axes[1].margin : 7)
  const slot = Math.max(1, end - start) / Math.max(n, 1)
  const center = (i: number) => start + slot * (i + 0.5)
  const bothBars = visible.every(Boolean) && leftType === 'bar' && rightType === 'bar'
  const lane = Math.min(60, slot * (bothBars ? 0.35 : 0.56))
  const [bar, shift] = useChartTween([lane, bothBars ? lane * 0.56 : 0], options.animated, ref)
  const offset = (i: number) => (i === 0 ? -shift : shift)
  const top = 36,
    bottom = height - 27
  // A fixed starting point lets the zero lines move with the marks, even
  // when an updated series changes sign or switches from a line to bars.
  const initial = useRef(axes.map((a) => a.origin)).current
  const animated = useChartTween(
    [
      ...axes.map((a) => a.origin - initial[a.i]),
      ...axes.flatMap((a) => a.ticks.map((d) => a.origin - initial[a.i] + (visible[a.i] ? d : 0))),
    ],
    options.animated,
    ref,
  )
  const live = axes
    .filter((a) => visible[a.i])
    .map((a) => ({ ...a, origin: initial[a.i] + animated[a.i] }))
    .map((a) => ({
      ...a,
      marks: a.values.map((v, index) =>
        v === null
          ? null
          : {
              x: center(index),
              y: initial[a.i] + animated[2 + a.i * n + index],
              bottom: a.origin,
              index,
            },
      ),
    }))
  const items = labels.map((label, i) => {
    const rows = live.map((a) => {
      const v = a.values[i]
      const formatValue = a.i === 0 ? options.formatValue : formatRight
      return {
        name: a.name,
        color: a.color,
        value: v === null ? '—' : chartValue(v, { unit: a.unit, formatValue }),
      }
    })
    return {
      label,
      x: center(i),
      y: Math.min(bottom, ...live.map((a) => a.marks[i]?.y ?? bottom)),
      disabled: live.every((a) => a.values[i] === null),
      rows,
    }
  })
  // Derive the stride before rounding tick positions so adjacent time labels
  // never get squeezed together on narrow plots.
  const factor = (s: string) => (/^[0-9:.,+\s-]+$/.test(s) ? 0.8 : 1)
  const labelWidth = labels.reduce((max, s) => Math.max(max, Math.min(90, textWidth(s) * factor(s) + 6)), 24)
  const stride = Math.max(1, Math.ceil(labelWidth / slot))
  const labelCount = Math.min(n, Math.max(2, Math.floor((n - 1) / stride) + 1))
  const ticks = Array.from({ length: labelCount }, (_, i) =>
    labelCount <= 1 ? 0 : Math.round(((n - 1) * i) / (labelCount - 1)),
  )
  const available = ticks.length < 2 ? end - start : Math.floor((n - 1) / (ticks.length - 1)) * slot
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      options={{ 'aria-label': '双轴图', ...options }}
      items={items}
      legend={legend}
      empty={!live.length}
      hitTest={(px) => (px < start || px >= end ? null : Math.floor((px - start) / slot))}
    >
      {({ active }) => (
        <svg width={width} height={height} aria-hidden className="yuani-dual">
          {active !== null && (
            <rect
              className="yma-highlight"
              x={start + slot * active}
              y={top - 6}
              width={slot}
              height={bottom - top + 12}
              rx={6}
              fill="var(--yuani-primary-soft)"
              opacity=".72"
            />
          )}
          {grid &&
            live[0].lines.map((t, i) => (
              <line
                key={i}
                x1={start}
                x2={end}
                y1={t.y}
                y2={t.y}
                stroke="var(--yuani-border)"
                strokeDasharray="3 3"
              />
            ))}
          {live.map((a) => {
            const first = a.i === 0
            const x = first ? start : end
            const dir = first ? -1 : 1
            const title = a.name + (a.unit ? ' · ' + a.unit.trim() : '')
            return (
              <g key={a.i} fill="var(--yuani-muted)" fontSize={11}>
                <circle cx={first ? 5 : width - 5} cy={11} r={4} fill={a.color} />
                <text
                  x={first ? 15 : width - 15}
                  y={15}
                  fontWeight={570}
                  textAnchor={first ? 'start' : 'end'}
                >
                  {shorten(title, (live.length === 2 ? width / 2 : width) - 22)}
                </text>
                <line x1={x} x2={x} y1={top} y2={bottom} stroke={a.color} strokeOpacity=".46" />
                {a.lines.map((t, j) => (
                  <g key={j}>
                    <text x={x + dir * 7} y={t.y + 4} textAnchor={first ? 'end' : 'start'}>
                      {shorten(t.label, a.margin - 8)}
                    </text>
                    <line x1={x} x2={x + dir * 4} y1={t.y} y2={t.y} stroke={a.color} />
                  </g>
                ))}
                {kinds[a.i] === 'bar' && (
                  <line
                    x1={start}
                    x2={end}
                    y1={a.origin}
                    y2={a.origin}
                    stroke={a.color}
                    strokeOpacity=".38"
                  />
                )}
              </g>
            )
          })}
          {ticks.map((i) => {
            const value = shorten(labels[i], (available - 4) / factor(labels[i]))
            const half = textWidth(value) / 2
            return (
              <text
                key={i}
                x={Math.max(half, Math.min(width - half, center(i)))}
                y={height - 6}
                textAnchor="middle"
                fontSize="11"
                fill={active === i ? 'var(--yuani-primary)' : 'var(--yuani-muted)'}
              >
                {value}
              </text>
            )
          })}
          {live
            .filter((a) => kinds[a.i] === 'bar')
            .map((a) => (
              <g key={'bars' + a.i}>
                <defs>
                  <linearGradient id={id + '-bar' + a.i} x2="0" y2="1">
                    <stop stopColor={a.color} />
                    <stop offset="1" stopColor={a.color} stopOpacity=".72" />
                  </linearGradient>
                </defs>
                {a.marks.map(
                  (p, i) =>
                    p && (
                      <path
                        key={i}
                        className="yma-column"
                        d={column(p.x + offset(a.i) - bar / 2, bar, p.bottom, p.y, 5)}
                        opacity={active === null || active === i ? 1 : 0.55}
                        fill={'url(#' + id + '-bar' + a.i + ')'}
                      />
                    ),
                )}
              </g>
            ))}
          {live
            .filter((a) => kinds[a.i] === 'line')
            .map((a) => (
              <g key={'lines' + a.i}>
                {segments(a.marks).map((run) => (
                  <g key={run[0].index}>
                    <path
                      className="yma-curve"
                      d={strokePath(run, smooth)}
                      pathLength="1"
                      stroke={a.color}
                      fill="none"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {run.map(({ x, y, index }) =>
                      run.length === 1 || index === active || (showPoints && slot >= 11) ? (
                        <g key={index}>
                          {index === active && (
                            <circle className="yma-ring" cx={x} cy={y} r={9} fill={a.color} opacity=".2" />
                          )}
                          <circle
                            cx={x}
                            cy={y}
                            r={index === active ? 4.5 : 3}
                            fill="var(--yuani-surface)"
                            stroke={a.color}
                            strokeWidth="2"
                          />
                        </g>
                      ) : null,
                    )}
                  </g>
                ))}
              </g>
            ))}
        </svg>
      )}
    </ChartFrame>
  )
}

export type ParallelCoordinatesProps = ChartOptions & {
  axes: readonly ParallelAxis[]
  data: readonly ParallelRecord[]
  grid?: boolean
  showPoints?: boolean
  levels?: number
  lineWidth?: number
}

export function ParallelCoordinates({
  axes,
  data,
  grid = true,
  showPoints = true,
  levels = 4,
  lineWidth = 2.4,
  ...options
}: ParallelCoordinatesProps) {
  const { width, height, ref } = useChartSize(options.height)
  const valid = data.map((row) => axes.length >= 2 && axes.every((_, i) => Number.isFinite(row.values[i])))
  const invalid = axes.some((a) => Number.isFinite(a.min) && Number.isFinite(a.max) && a.min! >= a.max!)
  const grouped = data.some((row) => row.group)
  const ids = new Map<string, number>()
  const keys: { color: string; name: string; disabled: boolean }[] = []
  const groups = data.map((row, i) => {
    const name = grouped ? row.group || '其他' : row.label
    const key = grouped ? name : String(i)
    if (!ids.has(key)) {
      ids.set(key, keys.length)
      keys.push({ name, color: row.color ?? chartColor(keys.length), disabled: true })
    }
    const index = ids.get(key)!
    if (valid[i]) keys[index].disabled = false
    return index
  })
  const { visible, legend } = useChartLegend(keys, options.legend)
  const levelCount = Number.isFinite(levels) ? Math.min(6, Math.max(2, Math.round(levels))) : 4
  const weight = Number.isFinite(lineWidth) ? Math.min(7, Math.max(1, lineWidth)) : 2.4
  const m = axes.length
  const pad = Math.min(54, width / Math.max(2 * m, 5))
  const step = (width - 2 * pad) / Math.max(1, m - 1)
  const maxWidth = step - 7
  const top = height < 160 ? 40 : 52,
    bottom = height - 25
  const scales = axes.map((axis, k) =>
    parallelScale(
      axis,
      data.flatMap((row, i) => (valid[i] ? [row.values[k]] : [])),
      levelCount,
    ),
  )
  const points = useChartTween(
    data.flatMap((row, i) => scales.map((s, k) => (valid[i] ? s.project(row.values[k]) : 0))),
    options.animated,
    ref,
  )
  const y = (fraction: number) => bottom - fraction * (bottom - top)
  const x = (i: number) => pad + i * step
  const items = data.map((row, i) => {
    const color = row.color ?? keys[groups[i]].color
    const coords = axes.map((_, j) => ({ x: x(j), y: y(points[i * m + j]) }))
    const rows = axes.map((a, k) => ({
      color,
      name: a.label,
      value: chartValue(row.values[k], { ...options, unit: a.unit ?? options.unit }),
    }))
    return {
      x: pad,
      y: coords[0]?.y ?? height / 2,
      label: row.label,
      disabled: !valid[i] || !visible[groups[i]],
      color,
      rows,
      points: coords,
    }
  })
  const levelsList = Array.from({ length: levelCount + 1 }, (_, i) => i)
  const idsToShow = items.flatMap((item, i) => (item.disabled ? [] : [i]))
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      options={{ 'aria-label': '平行坐标图', ...options }}
      legend={legend}
      items={items}
      empty={invalid || !idsToShow.length}
      hitTest={(px, py) => nearestLine(items, px, py)}
    >
      {({ active }) => (
        <svg className="yuani-parallel" width={width} height={height} aria-hidden>
          {grid &&
            levelsList.map((k) => (
              <line
                key={k}
                x1={pad}
                x2={width - pad}
                y1={y(k / levelCount)}
                y2={y(k / levelCount)}
                stroke="var(--yuani-border)"
                strokeDasharray="3 3"
              />
            ))}
          {axes.map((_, i) => (
            <line
              key={i}
              x1={x(i)}
              x2={x(i)}
              y1={top}
              y2={bottom}
              stroke="var(--yuani-control-border)"
              strokeOpacity=".72"
            />
          ))}
          {idsToShow
            .filter((i) => i !== active)
            .concat(active === null ? [] : [active])
            .map((i) => {
              const { points, color } = items[i]
              const focused = active === i
              return (
                <g className="yma-sample" key={i} opacity={focused ? 1 : active === null ? 0.78 : 0.2}>
                  <path
                    className="yma-curve"
                    d={'M' + points.map((p) => [p.x, p.y]).join('L')}
                    pathLength={1}
                    strokeWidth={focused ? weight + 1 : weight}
                    fill="none"
                    stroke={color}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {(showPoints || focused) &&
                    points.map(({ x, y }, j) => (
                      <g key={j}>
                        {focused && (
                          <circle className="yma-ring" cx={x} cy={y} r={7.5} fill={color} opacity=".16" />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={focused ? 4 : 2.7}
                          fill="var(--yuani-surface)"
                          stroke={color}
                          strokeWidth={focused ? 2.3 : 1.7}
                        />
                      </g>
                    ))}
                </g>
              )
            })}
          {axes.map((a, i) => {
            const limit = i === 0 || i === m - 1 ? Math.min(pad * 2 - 2, maxWidth) : maxWidth
            const compact = height < 160
            const tickStride = Math.max(1, Math.ceil((28 * levelCount) / (bottom - top)))
            const stride = Math.max(1, Math.ceil(24 / step))
            const labelStride = i % stride === 0
            return (
              <g
                key={i}
                transform={'translate(' + x(i) + ' 0)'}
                fill="var(--yuani-muted)"
                fontSize={11}
                textAnchor="middle"
              >
                {labelStride && (
                  <text y={13} fill="var(--yuani-text)" fontSize={12} fontWeight={570}>
                    {shorten(a.label, limit)}
                  </text>
                )}
                {!compact && labelStride && (
                  <text y={28}>
                    {shorten((a.invert ? '↓ ' : '') + (a.unit ?? options.unit ?? ''), limit)}
                  </text>
                )}
                {levelsList.map((j) => {
                  const t = y(j / levelCount)
                  const middle = j > 0 && j < levelCount
                  const value = scales[i].ticks[j]
                  const room = (i === 0 ? pad : step * 0.62) - 9
                  const number = middle ? j % tickStride === 0 && textWidth(value) * 0.8 <= room : labelStride
                  return (
                    <g key={j}>
                      <line x1={-4} x2={4} y1={t} y2={t} stroke="var(--yuani-control-border)" />
                      {number && (
                        <text
                          x={middle ? -7 : 0}
                          y={j === 0 ? t + 17 : middle ? t + 4 : t - 8}
                          textAnchor={middle ? 'end' : 'middle'}
                          stroke="var(--yuani-surface)"
                          strokeWidth={3}
                          paintOrder="stroke"
                        >
                          {middle ? value : shorten(value, limit)}
                        </text>
                      )}
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      )}
    </ChartFrame>
  )
}
