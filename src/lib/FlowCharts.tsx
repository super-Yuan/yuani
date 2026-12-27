import { useId, useRef, useState, type SyntheticEvent } from 'react'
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
import { bounded, network, type NetworkProps } from './networkGeometry.ts'
import { polar, sector } from './hierarchyGeometry.ts'
import { shorten, textWidth } from './cartesianGeometry.ts'
import { chordLayout, chordRibbon, positive, streamLayout, streamPath } from './flowGeometry.ts'

export type ChordChartProps = ChartOptions &
  NetworkProps & {
    gap?: number
    ringWidth?: number
    startAngle?: number
    gradient?: boolean
    directed?: boolean
  }
export type StreamChartProps = ChartOptions & {
  labels: readonly string[]
  series: readonly ChartSeries[]
  smooth?: boolean
  baseline?: 'center' | 'zero'
  mode?: 'value' | 'percent'
  grid?: boolean
  showLabels?: boolean
  showPoints?: boolean
}

export function ChordChart({
  nodes,
  links,
  showLabels = true,
  gap = 4,
  ringWidth = 12,
  startAngle = 0,
  gradient = true,
  directed = true,
  ...options
}: ChordChartProps) {
  const id = useId()
  const { width, height, ref } = useChartSize(options.height)
  const model = network(nodes, links)
  const { points, edges } = model
  const colors = nodes.map((n, i) => n.color ?? chartColor(i))
  // The legend controls origins. A hidden origin can still receive other flows.
  const { legend, visible } = useChartLegend(
    points.map(({ i, label, to }) => ({ name: label, color: colors[i], disabled: !to.length })),
    options.legend,
  )
  const { arcs, sections, ends } = chordLayout(model, visible, gap, startAngle)
  const angles = useChartTween(sections, options.animated, ref)
  const slots = useChartTween(ends, options.animated, ref)
  const captions = showLabels && width >= 144 && height >= 145
  const margin = captions
    ? Math.min(
        width * 0.23,
        74,
        nodes.reduce((n, d) => Math.max(n, textWidth(d.label) + 11), 25),
      )
    : 8
  const cx = width / 2,
    cy = height / 2
  const outer = Math.max(4, Math.min(cx - margin, cy - (captions ? 25 : 8)))
  const [thickness] = useChartTween([bounded(ringWidth, 12, 3, 42)], options.animated, ref)
  const inner = outer - Math.min(outer * 0.48, thickness)
  const r = Math.max(1, inner - 2)
  const pointer = useRef<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  function track(e: SyntheticEvent<SVGSVGElement>) {
    const target = (e.target as Element).closest('[data-yf-node],[data-yf-link]')
    const node = target?.getAttribute('data-yf-node')
    const link = target?.getAttribute('data-yf-link')
    pointer.current = node != null ? +node : link != null ? edges[+link].b : null
    setHover(link != null ? +link : null)
  }
  const current = hover === null ? undefined : edges[hover]
  const occupied: { x: number; y: number; w: number }[] = []
  const items = arcs.map(({ input, output, disabled }, i) => {
    const start = angles[2 * i],
      end = angles[2 * i + 1]
    const middle = (start + end) / 2
    const [x, y] = polar(middle, outer)
    const [u, v] = polar(middle, outer + 17)
    const { label } = nodes[i]
    const caption = shorten(
      label,
      Math.min(80, Math.max(12, 2 * (cx - Math.abs(u) - 2) + Math.abs(Math.sin(middle)) * 11)),
    )
    const w = textWidth(caption)
    const tx = Math.max(-cx + w / 2 + 1, Math.min(cx - w / 2 - 1, u + Math.sin(middle) * w * 0.45))
    const show =
      captions &&
      !disabled &&
      !occupied.some((p) => Math.abs(p.x - tx) < (p.w + w) / 2 + 4 && Math.abs(p.y - v) < 15)
    if (show) occupied.push({ x: tx, y: v, w })
    const link = current?.b === i && visible[current.a] ? current : null
    const rows = link
      ? [{ name: '流量', value: chartValue(link.value, options), color: link.color ?? colors[link.a] }]
      : [
          { name: '流入', value: chartValue(input, options), color: colors[i] },
          { name: '流出', value: chartValue(output, options), color: colors[i] },
        ]
    return {
      label: link ? nodes[link.a].label + ' → ' + label : label,
      x: x + cx,
      y: y + cy,
      rows,
      start,
      end,
      disabled,
      show,
      tx,
      ty: v,
      caption,
    }
  })
  return (
    <ChartFrame
      options={{
        'aria-label': '弦图',
        ...options,
        empty: options.empty ?? (model.invalid ? '节点标识重复' : undefined),
      }}
      sizeRef={ref}
      items={items}
      height={height}
      legend={legend}
      hitTest={() => pointer.current}
      empty={!edges.length}
    >
      {({ active }) => (
        <svg
          aria-hidden
          className="yuani-chord"
          width={width}
          height={height}
          onPointerMoveCapture={track}
          onPointerDownCapture={track}
          onClickCapture={track}
          onPointerLeave={(e) => {
            if (e.pointerType !== 'touch') {
              pointer.current = null
              setHover(null)
            }
          }}
        >
          <g transform={'translate(' + cx + ' ' + cy + ')'}>
            {edges.map(({ a, b, color }, i) => {
              const offset = 4 * i
              if (slots[offset + 1] - slots[offset] <= 1e-9) return null
              const { path, from, to } = chordRibbon(
                slots[offset],
                slots[offset + 1],
                slots[offset + 2],
                slots[offset + 3],
                r,
                directed,
              )
              const key = id + '-link-' + i
              const mix = gradient && !color
              const focus =
                active !== null &&
                (current?.b === active && visible[current.a] ? i === hover : active === a || active === b)
              return (
                <g
                  key={i}
                  className="yf-link"
                  data-yf-link={i}
                  opacity={active === null ? 0.66 : focus ? 0.88 : 0.2}
                  pointerEvents={visible[a] ? 'auto' : 'none'}
                >
                  {mix && (
                    <defs>
                      <linearGradient
                        id={key}
                        gradientUnits="userSpaceOnUse"
                        x1={from[0]}
                        x2={to[0]}
                        y1={from[1]}
                        y2={to[1]}
                      >
                        <stop stopColor={colors[a]} />
                        <stop offset="1" stopColor={colors[b]} />
                      </linearGradient>
                    </defs>
                  )}
                  <path
                    d={path}
                    fill={mix ? 'url(#' + key + ')' : (color ?? colors[a])}
                    stroke="var(--yuani-surface)"
                    strokeWidth={0.8}
                  />
                  {focus && directed && <path d={'M' + from + 'Q0 0 ' + to} className="yf-current" />}
                </g>
              )
            })}
            {items.map(({ start, end, disabled, show, tx, ty, caption }, i) => {
              if (end - start <= 1e-9) return null
              const focus = active === i
              const ink = colors[i]
              return (
                <g key={i} data-yf-node={i} pointerEvents={disabled ? 'none' : 'auto'}>
                  <path
                    className="yf-arc"
                    d={sector(start, end, inner, outer)}
                    fill={ink}
                    opacity={focus || active === null ? 1 : 0.82}
                  />
                  {focus && (
                    <path className="yf-focus" d={sector(start, end, outer + 2, outer + 5)} fill={ink} />
                  )}
                  <path fill="transparent" d={sector(start, end, inner - 1, outer + 8)} />
                  {show && (
                    <text className="yf-label" x={tx} y={ty} fontWeight={focus ? 690 : 540}>
                      {caption}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        </svg>
      )}
    </ChartFrame>
  )
}

export function StreamChart({
  labels,
  series,
  smooth = true,
  baseline = 'center',
  mode = 'value',
  grid = true,
  showLabels = true,
  showPoints = true,
  ...options
}: StreamChartProps) {
  const id = useId()
  const { width, height, ref } = useChartSize(options.height)
  const colors = series.map((s, i) => s.color ?? chartColor(i))
  const values = series.map((s) => labels.map((_, j) => positive(s.values[j])))
  const { legend, visible } = useChartLegend(
    series.map(({ name }, i) => ({ name, color: colors[i], disabled: !values[i].some(Boolean) })),
    options.legend,
  )
  const percent = mode === 'percent'
  const count = labels.length
  const { rows, totals, maximum, scaled } = streamLayout(
    values,
    count,
    visible,
    baseline === 'center',
    percent,
  )
  const top = 10,
    bottom = height - (showLabels ? 33 : 10)
  const heightOfBands = bottom - top
  const center = (top + bottom) / 2
  const pad = showLabels
    ? Math.min(
        width * 0.15,
        Math.max(
          15,
          Math.min(
            42,
            labels.reduce((l, x) => Math.max(l, textWidth(x) / 2 + 3), 0),
          ),
        ),
      )
    : 7
  const left = Math.min(width / 4, pad),
    right = width - left
  const step = (right - left) / Math.max(1, count - 1)
  const xs = labels.map((_, i) => (count === 1 ? width / 2 : left + step * i))
  const painted = useChartTween(rows.flat(), options.animated, ref)
  const edges = rows.map((row, i) => row.map((_, k) => center + heightOfBands * painted[2 * count * i + k]))
  const longest = labels.reduce((n, s) => Math.max(n, textWidth(s)), 0)
  const tickWidth = Math.min(84, Math.max(10, 2 * pad - 4, longest < 40 ? longest : 0))
  const skip = Math.max(1, Math.ceil((tickWidth + 12) / Math.max(1, step)))
  const ticks = xs.flatMap((x, i) =>
    i === count - 1 || (i % skip === 0 && ((count - 1 - i) * step >= tickWidth + 8 || i === 0))
      ? [{ x, i }]
      : [],
  )
  const items = labels.map((label, j) => {
    const rows = series.flatMap(({ name }, i) => {
      if (!visible[i]) return []
      const raw = values[i][j]
      const ratio = totals[j] ? scaled[i][j] / totals[j] : 0
      return [
        {
          name,
          color: colors[i],
          value: percent ? (ratio * 100).toFixed(1) + '%' : chartValue(raw, options),
        },
      ]
    })
    if (!percent && rows.length > 1)
      rows.push({
        name: '合计',
        color: 'var(--yuani-muted)',
        value: chartValue(totals[j] * maximum, options),
      })
    return { x: xs[j], y: center, label, rows }
  })
  function at(x: number) {
    if (count === 1) return 0
    if (!step) return null
    return Math.min(count - 1, Math.max(0, Math.round((x - left) / step)))
  }
  return (
    <ChartFrame
      options={{ 'aria-label': '河流图', ...options }}
      height={height}
      items={items}
      sizeRef={ref}
      legend={legend}
      hitTest={at}
      empty={!count || !maximum}
    >
      {({ active }) => (
        <svg className="yuani-stream" width={width} height={height} aria-hidden>
          {grid && (
            <g stroke="var(--yuani-border)" strokeDasharray="3 4">
              {ticks.map(({ x, i }) => (
                <line key={i} x1={x} x2={x} y1={top} y2={bottom} />
              ))}
              <line
                x1={left}
                x2={right}
                y1={baseline === 'center' ? center : bottom}
                y2={baseline === 'center' ? center : bottom}
              />
            </g>
          )}
          {edges.map((row, i) => {
            const key = id + '-lane-' + i
            const band =
              count === 1 ? streamPath([...row, ...row], [left, right], false) : streamPath(row, xs, smooth)
            return (
              <g key={key} className="yf-band" opacity={visible[i] ? 1 : 0}>
                <defs>
                  <linearGradient id={key} x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor={colors[i]} stopOpacity={0.97} />
                    <stop offset="1" stopColor={colors[i]} stopOpacity={0.68} />
                  </linearGradient>
                </defs>
                <path
                  d={band}
                  fill={'url(#' + key + ')'}
                  stroke="var(--yuani-surface)"
                  strokeWidth={1}
                  strokeLinejoin="round"
                />
              </g>
            )
          })}
          {showLabels &&
            ticks.map(({ x, i }) => (
              <text
                key={i}
                className="yf-label"
                x={x}
                y={height - 11}
                opacity={active !== null && Math.abs(xs[active] - x) < tickWidth + 7 ? 0 : 1}
              >
                {shorten(labels[i], tickWidth)}
              </text>
            ))}
          {active !== null && (
            <g className="yf-marker" style={{ transform: 'translateX(' + xs[active] + 'px)' }}>
              <line y1={top} y2={bottom} stroke="var(--yuani-surface)" strokeWidth="3" />
              <line y1={top} y2={bottom} stroke="var(--yuani-text)" strokeWidth="1" strokeDasharray="3 3" />
              {showPoints &&
                edges.map((row, i) => {
                  const a = row[2 * active],
                    b = row[2 * active + 1]
                  return b - a > 3 && visible[i] ? (
                    <circle
                      key={i}
                      style={{ transform: 'translateY(' + (a + b) / 2 + 'px)' }}
                      r={Math.min(4.5, (b - a) / 2)}
                      stroke="var(--yuani-surface)"
                      strokeWidth={2}
                      fill={colors[i]}
                    />
                  ) : null
                })}
              {showLabels && (
                <text className="yf-label" fontWeight={680} y={height - 11}>
                  {shorten(labels[active], tickWidth)}
                </text>
              )}
            </g>
          )}
        </svg>
      )}
    </ChartFrame>
  )
}
