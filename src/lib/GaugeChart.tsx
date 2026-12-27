import { memo, useRef } from 'react'
import { useChartTween, chartColor, type ChartOptions } from './ChartFrame.tsx'

export type GaugeBand = { to: number; color: string }
export type GaugeChartProps = Pick<
  ChartOptions,
  'aria-label' | 'height' | 'animated' | 'empty' | 'className' | 'style' | 'unit' | 'formatValue'
> & {
  value: number
  min?: number
  max?: number
  label?: string
  color?: string
  /** Absolute upper bounds, in the same units as value. */
  bands?: readonly GaugeBand[]
  goal?: number
  showTicks?: boolean
  showNeedle?: boolean
  precision?: number
}

const angle = (ratio: number) => (ratio - 0.5) * 248
function point(t: number, r: number) {
  const a = (angle(t) * Math.PI) / 180
  return { x: r * Math.sin(a), y: -r * Math.cos(a) }
}
const radius = 100
function arc(start: number, end: number) {
  const a = point(start, radius),
    b = point(end, radius)
  const large = angle(end) - angle(start) > 180 ? 1 : 0
  return `M${a.x} ${a.y} A${radius} ${radius} 0 ${large} 1 ${b.x} ${b.y}`
}
function tickLabel(n: number) {
  return Math.abs(n) >= 10000
    ? n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })
    : String(+n.toPrecision(5))
}
function dialBands(bands: readonly GaugeBand[], min: number, max: number, color: string) {
  const pieces = []
  let from = 0
  for (const item of [...bands].filter((b) => Number.isFinite(b.to)).sort((a, b) => a.to - b.to)) {
    const to = Math.min(1, (item.to - min) / (max - min))
    if (to > from) {
      pieces.push({ from, to, color: item.color })
      from = to
    }
  }
  if (from < 1) pieces.push({ from, to: 1, color })
  return pieces
}

const GaugeTicks = memo(function GaugeTicks({ min, max }: { min: number; max: number }) {
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40,
      major = i % 10 === 0
    const tick = point(t, 89),
      base = point(t, major ? 78 : 84),
      text = point(t, 126)
    const name = major ? tickLabel(min + (max - min) * t) : ''
    return (
      <g key={i}>
        <line
          x1={tick.x}
          y1={tick.y}
          x2={base.x}
          y2={base.y}
          stroke={major ? 'var(--yuani-muted)' : 'var(--yuani-control-border)'}
          strokeWidth={major ? 2 : 1.5}
          opacity={major ? 1 : 0.6}
          strokeLinecap="round"
        />
        {major && (
          <text
            x={i === 20 ? 0 : text.x + (i < 20 ? -3 : 3)}
            y={text.y + 4.5}
            textAnchor={i === 20 ? 'middle' : i < 20 ? 'end' : 'start'}
            fill="var(--yuani-muted)"
            fontSize={Math.min(15, 69 / name.length)}
          >
            {name}
          </text>
        )}
      </g>
    )
  })
})

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  unit = '',
  label = '',
  color = chartColor(0),
  bands = [],
  goal,
  animated = true,
  showTicks = true,
  showNeedle = true,
  precision = 0,
  formatValue,
  className = '',
  style,
  height = 248,
  empty = '暂无有效读数',
  'aria-label': name,
}: GaugeChartProps) {
  const valid =
    Number.isFinite(value) &&
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    max > min &&
    Number.isFinite(max - min)
  const actual = Math.max(min, Math.min(max, value))
  const fraction = valid ? (actual - min) / (max - min) : 0
  const ref = useRef<HTMLDivElement>(null)
  const [ratio] = useChartTween([fraction], animated, ref)
  const classes = 'yuani-gauge ' + className
  const h = Number.isFinite(height) ? Math.min(1600, Math.max(120, height)) : 248
  if (!valid)
    return (
      <div ref={ref} className={classes} style={{ height: h, ...style }} role="status">
        {empty}
      </div>
    )
  const target = goal !== undefined && goal >= min && goal <= max ? goal : undefined
  const digits = Number.isFinite(precision) ? Math.max(0, Math.min(8, Math.floor(precision))) : 0
  const format = (num: number) => {
    if (formatValue) return formatValue(num)
    const rounded = num.toFixed(digits)
    return +rounded === 0 ? (0).toFixed(digits) : rounded
  }
  const number = format(ratio === fraction ? actual : min + ratio * (max - min))
  const sections = dialBands(bands, min, max, color)
  const tint = sections.find((section) => ratio <= section.to)?.color ?? color
  const suffix = formatValue ? '' : unit
  const labelChars = Array.from(label)
  const space = Math.max(0, 11 - Array.from(suffix).length)
  const shortLabel =
    labelChars.length > space ? labelChars.slice(0, Math.max(0, space - 1)).join('') + '…' : label
  const caption = (shortLabel + ' ' + suffix).trim()
  const accessible =
    format(actual) + suffix + (target === undefined ? '' : '，目标 ' + format(target) + suffix)
  const marker = point(ratio, radius)
  return (
    <div
      ref={ref}
      className={classes}
      style={{ maxHeight: h, ...style }}
      aria-label={name || label || '仪表盘'}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={actual}
      aria-valuetext={accessible}
    >
      <svg viewBox="0 0 320 230" width="100%" height="100%" aria-hidden>
        <g transform="translate(160 139)">
          {sections.map(({ from, to, color: ink }) => {
            const pad = sections.length === 1 ? 0 : Math.min(0.0035, (to - from) / 5)
            const start = from + pad,
              end = to - pad
            return (
              <g
                key={to}
                fill="none"
                strokeWidth={13}
                stroke={ink}
                strokeLinecap={sections.length === 1 ? 'round' : 'butt'}
              >
                <path d={arc(start, end)} opacity=".19" />
                {ratio > start && <path d={arc(start, Math.min(end, ratio))} />}
              </g>
            )
          })}
          {showTicks && <GaugeTicks min={min} max={max} />}
          {target !== undefined && (
            <g transform={'rotate(' + angle((target - min) / (max - min)) + ')'}>
              <path
                fill="var(--yuani-text)"
                stroke="var(--yuani-surface)"
                strokeWidth="1.5"
                d="M-5 -118H5L0 -106Z"
              />
            </g>
          )}
          {showNeedle ? (
            <g transform={'rotate(' + angle(ratio) + ')'}>
              <path fill={tint} d="M-5 0 -1.2 -81 Q0 -86 1.2 -81 L5 0Z" />
              <circle cy="1.5" r="13.5" fill="var(--yuani-text)" opacity=".10" />
              <circle r="12" fill="var(--yuani-surface)" stroke={tint} strokeWidth="2.5" />
              <circle r="5" fill={tint} />
            </g>
          ) : (
            <circle
              cx={marker.x}
              cy={marker.y}
              r="7"
              stroke={tint}
              strokeWidth={3}
              fill="var(--yuani-surface)"
            />
          )}
          <g textAnchor="middle" transform={showNeedle ? 'translate(0,52)' : 'translate(0,3)'}>
            <text
              fill="var(--yuani-text)"
              fontSize={Math.min(
                showNeedle ? 36 : 44,
                (showNeedle ? 222 : 166) / Math.max(1, Array.from(number).length),
              )}
              fontWeight={650}
              letterSpacing="-.04em"
            >
              {number}
            </text>
            {caption && (
              <text
                y="25"
                fontSize={Math.min(15, 152 / Array.from(caption).length)}
                fill="var(--yuani-muted)"
              >
                {caption}
              </text>
            )}
          </g>
        </g>
      </svg>
    </div>
  )
}
