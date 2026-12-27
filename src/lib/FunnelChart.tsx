import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartTween,
  type ChartOptions,
  type ChartDatum,
  type ChartItem,
} from './ChartFrame.tsx'

export type FunnelChartProps = Omit<ChartOptions, 'legend'> & {
  data: readonly ChartDatum[]
  showRate?: boolean
  rateBase?: 'previous' | 'first'
  gap?: number
}

function stageRate(value: number, base: number) {
  const rate = (value / base) * 100
  if (!Number.isFinite(rate)) return '—'
  return +rate.toFixed(1) + '%'
}

// The top edge encodes this step; the lower edge meets the next step.
// Round inside each trapezoid to keep tiny and zero widths meaningful.
function trapezoid(center: number, y: number, top: number, bottom: number, height: number) {
  const r = Math.min(6, height / 5)
  const inset = Math.min(r / Math.hypot(top - bottom, height), 0.2)
  const dx = (top - bottom) * inset,
    dy = height * inset
  const tl = center - top / 2,
    tr = center + top / 2,
    bl = center - bottom / 2,
    br = center + bottom / 2
  const rb = Math.min(r, bottom / 3),
    rt = Math.min(r, top / 3)
  const end = y + height
  return `M${tl + rt} ${y} H${tr - rt}
    Q${tr} ${y} ${tr - dx / 2} ${y + dy}
    L${br + dx / 2} ${end - dy} Q${br} ${end} ${br - rb} ${end}
    H${bl + rb} Q${bl} ${end} ${bl - dx / 2} ${end - dy}
    L${tl + dx / 2} ${y + dy} Q${tl} ${y} ${tl + rt} ${y} Z`
}

export function FunnelChart({
  data,
  showRate = true,
  rateBase = 'previous',
  gap = 4,
  ...options
}: FunnelChartProps) {
  const dims = useChartSize(options.height)
  const { width, ref } = dims
  const max = data.reduce((m, d) => Math.max(m, d.value), 0)
  const empty = max === 0 || data.some((d) => !Number.isFinite(d.value) || d.value < 0)
  const h = empty ? dims.height : Math.max(data.length * 50, dims.height)
  const step = h / Math.max(data.length, 1)
  const spacing = Number.isFinite(gap) ? Math.max(0, Math.min(step / 3, gap)) : 4
  const divider = width < 340 ? width * 0.46 : width * 0.54
  const graph = Math.max(0, divider - 14)
  const ratios = useChartTween(
    data.map((item) => (empty ? 0 : item.value / max)),
    options.animated,
    dims.ref,
  )
  const stages = data.map((datum, i) => {
    const color = datum.color ?? chartColor(i)
    const text = empty ? '' : chartValue(datum.value, options)
    const base = rateBase === 'first' ? 0 : i - 1
    const rate = i > 0 && showRate && !empty ? stageRate(datum.value, data[base].value) : undefined
    return { ...datum, color, text, rate }
  })
  const items: ChartItem[] = stages.map(({ label, color, text, rate }, i) => ({
    x: graph / 2,
    y: step * (i + 0.5),
    label,
    rows: [
      { name: '数量', value: text, color },
      ...(rate ? [{ name: rateBase === 'first' ? '相对首步' : '相对上步', value: rate }] : []),
    ],
  }))
  return (
    <ChartFrame
      options={{ 'aria-label': '漏斗图', ...options }}
      sizeRef={ref}
      height={h}
      items={items}
      hitTest={(_, y) => (y < 0 || y >= h ? null : Math.floor(y / step))}
      empty={empty}
    >
      {({ active, selected }) => (
        <>
          <svg
            className="yuani-funnel"
            aria-hidden
            width={width}
            height={h}
            data-animated={options.animated !== false}
          >
            {stages.map(({ color, label }, i) => {
              const top = ratios[i] * graph,
                bottom = (ratios[i + 1] ?? ratios[i]) * graph
              const mid = step * (i + 0.5)
              return (
                <g
                  key={label + i}
                  data-current={i === active}
                  opacity={active === null || active === i ? 1 : 0.72}
                >
                  <line
                    x1={graph / 2 + (top + bottom) / 4 + 4}
                    y1={mid}
                    x2={divider}
                    y2={mid}
                    stroke={active === i ? color : 'var(--yuani-control-border)'}
                    strokeWidth={active === i ? 1.5 : 1}
                    strokeDasharray={active === i ? undefined : '3 3'}
                  />
                  <path
                    fill={color}
                    d={trapezoid(graph / 2, i * step + spacing / 2, top, bottom, step - spacing)}
                  />
                </g>
              )
            })}
          </svg>
          <div
            aria-hidden
            className="yuani-funnel-labels"
            style={{ left: divider, gridTemplateRows: 'repeat(' + data.length + ', minmax(0,1fr))' }}
            data-animated={options.animated !== false}
          >
            {stages.map(({ label, text, color, rate }, i) => (
              <div
                className="yuani-funnel-step"
                key={label + i}
                data-current={active === i}
                data-selected={selected === i}
              >
                <i style={{ background: color }} />
                <span>{label}</span>
                <strong>{text}</strong>
                {rate && <small>{rate}</small>}
              </div>
            ))}
          </div>
        </>
      )}
    </ChartFrame>
  )
}
