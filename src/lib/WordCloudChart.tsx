import { useMemo } from 'react'
import { ChartFrame, chartValue, useChartSize, type ChartDatum, type ChartOptions } from './ChartFrame.tsx'
import { cloudLayout } from './cloudLayout.ts'

export type WordCloudChartProps = Omit<ChartOptions, 'legend'> & {
  data: readonly ChartDatum[]
  minFont?: number
  maxFont?: number
  padding?: number
  rotation?: 'none' | 'mixed'
  shape?: 'rect' | 'ellipse'
  seed?: number
  maxWords?: number
  colors?: readonly string[]
}
const ink = ['#2154c4', '#007d75', '#6945bd', '#b9445b', '#146d9c', '#ad551b']
export function WordCloudChart({
  data,
  minFont = 13,
  maxFont = 43,
  padding = 5,
  rotation = 'none',
  shape = 'ellipse',
  seed = 0,
  maxWords = 60,
  colors = ink,
  ...options
}: WordCloudChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const { placed, count } = useMemo(
    () => cloudLayout(data, { width, height, minFont, maxFont, padding, shape, rotation, seed, maxWords }),
    [data, width, height, minFont, maxFont, padding, shape, rotation, seed, maxWords],
  )
  const palette = colors.length ? colors : ink
  const items = data.map(({ label, value, color }, i) => {
    const box = placed.get(i)
    return {
      label,
      x: box?.x ?? 0,
      y: box?.y ?? 0,
      disabled: !box,
      rows: [
        { name: '权重', value: chartValue(value, options), color: color ?? palette[i % palette.length] },
      ],
    }
  })
  function hitTest(x: number, y: number) {
    let nearest: null | number = null,
      best = 9
    for (const b of placed.values()) {
      const dx = Math.max(0, Math.abs(x - b.x) - b.width / 2),
        dy = Math.max(0, Math.abs(y - b.y) - b.height / 2)
      const d = Math.hypot(dx, dy)
      if (d < best) {
        nearest = b.i
        best = d
      }
    }
    return nearest
  }
  return (
    <ChartFrame
      options={{ 'aria-label': '词云图', ...options }}
      height={height}
      sizeRef={ref}
      items={items}
      empty={!placed.size}
      hitTest={hitTest}
      legend={
        placed.size < count ? (
          <div className="yw-count">
            已显示 {placed.size} / {count} 个词
          </div>
        ) : null
      }
    >
      {({ active }) => (
        <svg aria-hidden width={width} height={height} className="yuani-cloud">
          {Array.from(placed.values(), (box, rank) => {
            const { i, x, y, width: w, height: h, vertical, caption, size } = box
            const color = items[i].rows[0].color,
              current = i === active
            const s = size / 16
            return (
              <g
                key={i}
                className="yw-label"
                opacity={active === null || current ? 1 : 0.82}
                style={{ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')' }}
              >
                <g className="yw-enter" style={{ animationDelay: Math.min(rank, 16) * 24 + 'ms' }}>
                  {current && (
                    <rect
                      className="yw-active"
                      x={-w / (2 * s) - 2}
                      y={-h / (2 * s) - 1}
                      width={w / s + 4}
                      height={h / s + 2}
                      rx={4}
                      fill={color}
                      fillOpacity={0.11}
                      stroke={color}
                      strokeWidth={1 / s}
                    />
                  )}
                  <text
                    className="yw-text"
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={color}
                    fontSize={16}
                    fontWeight={rank < 4 ? 710 : 560}
                    textLength={(vertical ? h : w) / s}
                    lengthAdjust="spacingAndGlyphs"
                    writingMode={vertical ? 'vertical-rl' : 'horizontal-tb'}
                  >
                    {caption}
                  </text>
                </g>
              </g>
            )
          })}
        </svg>
      )}
    </ChartFrame>
  )
}
