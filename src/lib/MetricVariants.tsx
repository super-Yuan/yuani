import { RatingDistribution, type RatingDistributionProps } from './RatingDistribution.tsx'
import { useId, useState, type CSSProperties } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Statistic as BasicStatistic, type StatisticProps as ValueProps } from './Statistic.tsx'
import { Progress as BasicProgress, type ProgressProps as BarProps } from './Progress.tsx'

export type TrendPoint = { label: string; value: number }
type Decorated = {
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
type TrendProps = Omit<ValueProps, 'value' | 'onSelect'> & {
  mode: 'trend'
  series: readonly TrendPoint[]
  selectedIndex?: number
  onPointSelect?: (index: number) => void
  lowerIsBetter?: boolean
}
export type StatisticProps = ({ mode?: 'value' } & ValueProps) | TrendProps | RatingDistributionProps
export function Statistic(props: StatisticProps) {
  if (props.mode === 'distribution') return <RatingDistribution {...props} />
  if (props.mode === 'trend') return <Trend {...props} />
  const { mode: _, ...rest } = props
  return <BasicStatistic {...rest} />
}
function Trend({
  series,
  mode: _,
  selectedIndex,
  onPointSelect,
  lowerIsBetter = false,
  className,
  style,
  'aria-label': label,
  ...options
}: TrendProps) {
  const paint = useId()
  const [hover, preview] = useState<number>()
  const [local, setLocal] = useState<number>()
  const values = series.map((p) => p.value)
  if (!values.length || values.some((v) => !Number.isFinite(v)))
    return (
      <div role="status" className="ym-empty">
        暂无有效趋势数据
      </div>
    )
  const last = values.length - 1
  const selected = selectedIndex ?? local ?? last
  const cursor = hover ?? selected
  const at = Number.isInteger(cursor) && cursor >= 0 && cursor <= last ? cursor : last
  let low = values[0],
    high = low
  for (const n of values) {
    low = Math.min(low, n)
    high = Math.max(high, n)
  }
  const x = (i: number) => (last ? (i / last) * 100 : 50)
  const y = (v: number) => (high === low ? 38 : 65 - 54 * ((v - low) / (high - low)))
  const line = values.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ')
  const point = series[at]
  const delta = at ? point.value - values[at - 1] : 0
  const previous = at ? Math.abs(values[at - 1]) : 0
  const change = previous
    ? Math.abs((delta / previous) * 100).toLocaleString('zh-CN', {
        maximumFractionDigits: 1,
      }) + '%'
    : Math.abs(delta).toLocaleString('zh-CN', { maximumFractionDigits: 4 })
  const tone = !delta ? 'flat' : delta > 0 !== lowerIsBetter ? 'up' : 'down'
  function commit(i: number) {
    if (selectedIndex === undefined) setLocal(i)
    preview(undefined)
    onPointSelect?.(i)
  }
  return (
    <div className={['ym-trend', className].filter(Boolean).join(' ')} style={style}>
      <div className="ym-head">
        <BasicStatistic {...options} value={point.value} duration={options.duration ?? 260} />
        <div
          className="ym-delta"
          data-tone={tone}
          title={at ? '与 ' + series[at - 1].label + ' 相比' : '当前为首期'}
        >
          {delta ? (
            delta > 0 ? (
              <ArrowUpRight size={15} />
            ) : (
              <ArrowDownRight size={15} />
            )
          ) : (
            <Minus size={15} />
          )}
          {at ? (delta ? change : '持平') : '首期'}
        </div>
      </div>
      <div className="ym-plot" onPointerLeave={() => preview(undefined)}>
        <svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id={paint} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity=".19" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {last > 0 && <path d={line + ' L100 80 L0 80 Z'} fill={'url(#' + paint + ')'} />}
          <path
            d={line}
            className="ym-trace"
            fill="none"
            vectorEffect="non-scaling-stroke"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
          />
        </svg>
        <span className="ym-marker" style={{ left: x(at) + '%', top: (y(point.value) / 80) * 100 + '%' }} />
        <input
          aria-label={label ?? '选择趋势时点'}
          type="range"
          min={0}
          max={last}
          value={selected >= 0 && selected <= last ? selected : last}
          aria-valuetext={point.label + ' · ' + point.value}
          onPointerMove={(e) => {
            if (e.buttons || e.pointerType === 'touch') return
            const rect = e.currentTarget.getBoundingClientRect()
            preview(Math.max(0, Math.min(last, Math.round((last * (e.clientX - rect.left)) / rect.width))))
          }}
          onFocus={() => preview(undefined)}
          onInput={(e) => commit(Number(e.currentTarget.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit(at)
            }
          }}
        />
      </div>
      <div className="ym-axis">
        <span>{series[0].label}</span>
        <b>{point.label}</b>
        <span>{series[last].label}</span>
      </div>
    </div>
  )
}

export type ProgressSegment = {
  key: string
  label: string
  value: number
  color?: string
}
type StackedProps = Decorated & {
  mode: 'stacked'
  segments: readonly ProgressSegment[]
  max?: number
  selectedKey?: string
  onSegmentSelect?: (key: string) => void
  showLabel?: boolean
}
export type ProgressProps = BarProps | StackedProps
export function Progress(props: ProgressProps) {
  if (props.mode === 'stacked') return <Stacked {...props} />
  return <BasicProgress {...props} />
}
function Stacked({
  segments,
  max,
  selectedKey,
  onSegmentSelect,
  showLabel = true,
  className,
  style,
  'aria-label': label,
}: StackedProps) {
  const [hover, point] = useState('')
  const [local, setLocal] = useState('')
  const current = selectedKey ?? local
  const active = hover || current
  const entries = segments.map((s, i) => ({
    ...s,
    value: Number.isFinite(s.value) ? Math.max(0, s.value) : 0,
    color: s.color || 'var(--yuani-chart-' + ((i % 6) + 1) + ')',
  }))
  const total = entries.reduce((n, s) => n + s.value, 0)
  const limit = max && Number.isFinite(max) && max > 0 ? max : total
  const ratio = (n: number) =>
    limit
      ? ((n / limit) * 100).toLocaleString('zh-CN', {
          maximumFractionDigits: 1,
        }) + '%'
      : '0%'
  const selected = entries.find((s) => s.key === active)
  function choose(key: string) {
    const next = current === key ? '' : key
    if (selectedKey === undefined) setLocal(next)
    onSegmentSelect?.(next)
  }
  if (!entries.length)
    return (
      <div role="status" className="ym-empty">
        暂无分段数据
      </div>
    )
  return (
    <div
      className={['ym-stack', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label ?? '分段进度'}
    >
      {showLabel && (
        <div className="ym-head" data-over={total > limit || undefined}>
          <strong>
            {selected?.label ?? (total > limit ? '超出目标' : '合计')} ·{' '}
            {(selected?.value ?? total).toLocaleString('zh-CN')}
          </strong>
          <b>{ratio(selected?.value ?? total)}</b>
        </div>
      )}
      <div aria-hidden className="ym-track">
        {entries.map((s) => (
          <span
            key={s.key}
            style={{
              width: (100 * s.value) / (Math.max(total, limit) || 1) + '%',
              background: s.color,
              opacity: selected && active !== s.key ? 0.38 : 1,
            }}
            onPointerEnter={() => point(s.key)}
            onPointerLeave={() => point('')}
            onClick={() => choose(s.key)}
          />
        ))}
      </div>
      <div className="ym-legend">
        {entries.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={current === s.key}
            onPointerEnter={() => point(s.key)}
            onPointerLeave={() => point('')}
            onBlur={() => point('')}
            onFocus={() => point(s.key)}
            onClick={() => choose(s.key)}
          >
            <i style={{ background: s.color }} />
            {s.label}
            <span>{s.value.toLocaleString('zh-CN')}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
