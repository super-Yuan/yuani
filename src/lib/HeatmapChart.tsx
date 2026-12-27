import { ChartFrame, chartValue, useChartSize, type ChartOptions } from './ChartFrame.tsx'
import { compactNumber, shorten, textWidth } from './cartesianGeometry.ts'

export type HeatmapChartProps = ChartOptions & {
  xLabels: readonly string[]
  yLabels: readonly string[]
  values: readonly (readonly (number | null)[])[]
  min?: number
  max?: number
  colors?: readonly string[]
  gap?: number
  radius?: number
  showValues?: boolean
}

const scale = ['#ebf2ff', '#a2d5fa', '#4e9aee', '#3255cc', '#372c93']
function swatch(colors: readonly string[], t: number) {
  const p = t * (colors.length - 1)
  const i = Math.min(colors.length - 2, Math.floor(p))
  const a = colors[i],
    b = colors[i + 1],
    ratio = p - i
  const css = 'color-mix(in srgb,' + a + ',' + b + ' ' + (ratio * 100).toFixed(2) + '%)'
  if (![a, b].every((v) => /^#[a-f0-9]{6}$/i.test(v))) return { color: css, ink: '#102035', outline: true }
  const channel = (s: string, j: number) => parseInt(s.slice(j * 2 + 1, j * 2 + 3), 16)
  const rgb = [0, 1, 2].map((j) => Math.round(channel(a, j) * (1 - ratio) + channel(b, j) * ratio))
  const light = rgb.reduce((n, v, j) => {
    const c = v / 255
    return n + [0.2126, 0.7152, 0.0722][j] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  }, 0)
  return { color: 'rgb(' + rgb.join(',') + ')', ink: light > 0.18 ? '#081626' : 'white', outline: false }
}

export function HeatmapChart({
  xLabels,
  yLabels,
  values,
  min,
  max,
  colors = scale,
  gap = 4,
  radius = 5,
  showValues = false,
  ...options
}: HeatmapChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const nx = xLabels.length,
    ny = yLabels.length
  const palette = colors.length > 1 ? colors : scale
  const cells = yLabels.flatMap((_, row) => xLabels.map((_, col) => values[row]?.[col]))
  let low = Infinity,
    high = -Infinity
  for (const n of cells)
    if (typeof n === 'number' && Number.isFinite(n)) {
      low = Math.min(low, n)
      high = Math.max(high, n)
    }
  const floor = Number.isFinite(min) ? min! : low,
    ceil = Number.isFinite(max) ? max! : high
  const labelWidth = yLabels.reduce((n, v) => Math.max(n, textWidth(v)), 0)
  const left = Math.min(width * 0.27, Math.max(14, labelWidth) + 10)
  const top = 3,
    w = Math.max(1, width - left - 3) / Math.max(1, nx),
    h = (height - 28) / Math.max(1, ny)
  const inset = Math.min(w * 0.35, h * 0.35, Number.isFinite(gap) ? Math.max(0, gap) : 4)
  const r = Math.min((w - inset) / 2, (h - inset) / 2, Number.isFinite(radius) ? Math.max(0, radius) : 5)
  const strideX = Math.max(
    1,
    Math.ceil(xLabels.reduce((m, s) => Math.max(m, Math.min(86, textWidth(s) + 4)), 19) / w),
  )
  const strideY = Math.max(1, Math.ceil(17 / h))
  const items = cells.map((v, i) => {
    const col = i % nx,
      row = Math.floor(i / nx),
      x = left + (col + 0.5) * w,
      y = top + (row + 0.5) * h
    const disabled = typeof v !== 'number' || !Number.isFinite(v)
    const span = ceil - floor
    const fraction =
      disabled || floor === ceil
        ? 0.5
        : Number.isFinite(span)
          ? (v - floor) / span
          : (v / 2 - floor / 2) / (ceil / 2 - floor / 2)
    const { color, ink, outline } = disabled
      ? { color: 'var(--yuani-canvas)', ink: '', outline: false }
      : swatch(palette, Math.min(1, Math.max(0, fraction)))
    const label = yLabels[row] + ' · ' + xLabels[col]
    const text = disabled ? '—' : options.formatValue ? chartValue(v, options) : compactNumber(v)
    return {
      x,
      y,
      col,
      row,
      color,
      ink,
      outline,
      label,
      text,
      disabled,
      rows: [{ name: '数值', value: disabled ? '—' : chartValue(v, options), color }],
    }
  })
  const legend = options.legend !== false && (
    <div className="yuani-heat-scale">
      <span>{chartValue(floor, options)}</span>
      <i
        style={{
          background:
            floor === ceil
              ? swatch(palette, 0.5).color
              : 'linear-gradient(to right,' + palette.join(',') + ')',
        }}
      />
      {ceil !== floor && <span>{chartValue(ceil, options)}</span>}
      {items.some((cell) => cell.disabled) && <span className="yuani-heat-missing">缺测</span>}
    </div>
  )
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      columns={nx}
      options={{ 'aria-label': '热力图', ...options }}
      items={items}
      legend={legend}
      empty={low > high || floor > ceil}
      hitTest={(x, y) => {
        const ix = Math.floor((x - left) / w),
          iy = Math.floor((y - top) / h)
        return ix < 0 || ix >= nx || iy < 0 || iy >= ny ? null : iy * nx + ix
      }}
    >
      {({ active }) => (
        <svg aria-hidden className="yuani-heat" width={width} height={height}>
          <g fontSize={11} fill="var(--yuani-muted)">
            {yLabels.map(
              (label, i) =>
                i % strideY === 0 && (
                  <text
                    key={i}
                    x={left - 7}
                    y={top + (i + 0.5) * h + 4}
                    textAnchor="end"
                    fill={active !== null && items[active].row === i ? 'var(--yuani-primary)' : undefined}
                  >
                    {shorten(label, left - 9)}
                  </text>
                ),
            )}
            {xLabels.map((label, i) => {
              if (i % strideX) return null
              const text = shorten(label, strideX * w - 4),
                half = textWidth(text) / 2
              return (
                <text
                  key={i}
                  x={Math.max(half, Math.min(width - half, left + (i + 0.5) * w))}
                  y={height - 6}
                  textAnchor="middle"
                  fill={active !== null && items[active].col === i ? 'var(--yuani-primary)' : undefined}
                >
                  {text}
                </text>
              )
            })}
          </g>
          {items.map(({ x, y, col, row, color, ink, outline, text, disabled }, i) => {
            const show = showValues && !disabled && textWidth(text) + 5 < w - inset && h - inset >= 16
            return (
              <g
                key={i}
                className="yh-tile"
                style={{ animationDelay: Math.min(220, 22 * (col + row)) + 'ms' }}
              >
                <rect
                  className="yh-cell"
                  x={x - (w - inset) / 2}
                  y={y - (h - inset) / 2}
                  width={w - inset}
                  height={h - inset}
                  rx={r}
                  fill={color}
                  stroke={disabled ? 'var(--yuani-control-border)' : undefined}
                  strokeDasharray={disabled ? '2 3' : undefined}
                />
                {show && (
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={ink}
                    stroke={outline ? '#fff' : undefined}
                    strokeWidth={outline ? 3 : 0}
                    paintOrder="stroke"
                    fontSize={12}
                    fontWeight={570}
                  >
                    {text}
                  </text>
                )}
              </g>
            )
          })}
          {active !== null && (
            <g key={active} className="yh-cursor">
              {['var(--yuani-surface)', 'var(--yuani-text)'].map((color, i) => (
                <rect
                  key={color}
                  x={items[active].x - w / 2 + inset / 2}
                  y={items[active].y - h / 2 + inset / 2}
                  width={w - inset}
                  height={h - inset}
                  rx={r}
                  fill="none"
                  stroke={color}
                  strokeWidth={Math.min(i === 0 ? 4 : 1.8, w * 0.25, h * 0.25)}
                />
              ))}
            </g>
          )}
        </svg>
      )}
    </ChartFrame>
  )
}
