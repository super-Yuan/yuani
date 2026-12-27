import { useId, useRef, useState, type PointerEvent, type SyntheticEvent } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  ChartFrame,
  useChartSize,
  useChartLegend,
  useChartTween,
  chartColor,
  chartValue,
  type ChartOptions,
} from './ChartFrame.tsx'
import { shorten, textWidth } from './cartesianGeometry.ts'
import {
  network,
  flowLevels,
  fitFlows,
  graphLayout,
  bounded,
  bendEdges,
  type NetworkProps,
  type Network,
} from './networkGeometry.ts'
export type { NetworkNode, NetworkLink } from './networkGeometry.ts'

export type SankeyChartProps = Omit<ChartOptions, 'legend'> &
  NetworkProps & {
    nodeWidth?: number
    nodeGap?: number
    align?: 'start' | 'end'
    gradient?: boolean
    showValues?: boolean
  }

export type GraphChartProps = ChartOptions &
  NetworkProps & {
    layout?: 'radial' | 'circle'
    draggable?: boolean
    directed?: boolean
    radius?: number
  }

// Native SVG hit testing follows the painted ribbons during every animation
// frame. Keep nodes as the single keyboard list even when a link is hit.
function useNetworkHit(model: Network) {
  const hit = useRef<number | null>(null)
  const [edge, hover] = useState<number | null>(null)
  function track(e: SyntheticEvent<SVGSVGElement>) {
    const target = (e.target as Element).closest('[data-yn-node],[data-yn-edge]')
    const node = target?.getAttribute('data-yn-node')
    const link = target?.getAttribute('data-yn-edge')
    hit.current = node != null ? +node : link != null ? (model.edges[+link]?.b ?? null) : null
    const index = link == null ? null : +link
    if (edge !== index) hover(index)
  }
  function leave(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType === 'touch') return
    hit.current = null
    hover(null)
  }
  return {
    handlers: {
      onPointerMoveCapture: track,
      onPointerDownCapture: track,
      onClickCapture: track,
      onPointerLeave: leave,
    },
    hitTest: () => hit.current,
    edge: edge !== null && model.edges[edge] ? edge : null,
  }
}
function nodeItems(
  model: Network,
  pointer: number | null,
  colors: string[],
  opts: ChartOptions,
  undirected = false,
) {
  const current = pointer === null ? undefined : model.edges[pointer]
  return model.points.map((p, i) => {
    if (current?.b === i) {
      const a = model.points[current.a]
      return {
        label: a.label + (undirected ? ' ↔ ' : ' → ') + p.label,
        rows: [
          { name: '权重', value: chartValue(current.value, opts), color: current.color ?? colors[current.a] },
        ],
      }
    }
    const row = (name: string, n: number) => ({ name, value: chartValue(n, opts), color: colors[i] })
    const rows = undirected
      ? [row('合计权重', p.input + p.output)]
      : [row('流入', p.input), row('流出', p.output)]
    return { label: p.label, rows: [...rows, { name: '连接', value: p.from.length + p.to.length + ' 条' }] }
  })
}
function focusNetwork(model: Network, active: number | null, edge: number | null) {
  const link = edge !== null && model.edges[edge].b === active ? edge : null
  const connected = new Set<number>()
  if (active !== null) {
    connected.add(active)
    const point = model.points[active]
    for (const i of link === null ? [...point.from, ...point.to] : [link]) {
      connected.add(model.edges[i].a)
      connected.add(model.edges[i].b)
    }
  }
  return {
    muted: (i: number) => active !== null && !connected.has(i),
    lit: (i: number) =>
      link === null ? model.edges[i].a === active || model.edges[i].b === active : link === i,
  }
}

export function SankeyChart({
  nodes,
  links,
  showLabels = true,
  showValues = true,
  gradient = true,
  nodeWidth = 14,
  nodeGap = 18,
  align = 'end',
  ...options
}: SankeyChartProps) {
  const id = useId()
  const dims = useChartSize(options.height)
  const { width, ref } = dims
  const model = network(nodes, links)
  const columns = flowLevels(model, align)
  const empty = !columns.length
  const bar = Math.min(bounded(nodeWidth, 14, 4, 40), Math.max(2, width / Math.max(2, columns.length * 2)))
  const gap = bounded(nodeGap, 18, 0, 64)
  const slot = showLabels && showValues ? 34 : showLabels || showValues ? 21 : 10
  const rows = columns.reduce((n, col) => Math.max(n, col.length), 0)
  const height = Math.max(dims.height, 12 + rows * (slot + gap) - gap)
  const { shapes, bands, step } = fitFlows(model, columns, width, height, bar, gap, slot)
  const center = height / 2
  const animated = useChartTween(
    shapes.flatMap((p) => [p.x, p.y - center, p.h]),
    options.animated,
    dims.ref,
  )
  const ribbons = useChartTween(
    bands.flatMap((b) => [b.start - center, b.end - center, b.size]),
    options.animated,
    dims.ref,
  )
  const [bw, progress] = useChartTween([bar, 1], options.animated, dims.ref)
  const colors = nodes.map((p, i) => p.color ?? chartColor(i))
  const pointer = useNetworkHit(model)
  const items = nodeItems(model, pointer.edge, colors, options).map((item, i) => {
    const x = animated[3 * i] + bw / 2 + shapes[i].x * (1 - progress)
    const h = animated[3 * i + 2]
    const y = center + animated[3 * i + 1] + h / 2
    const p = model.points[i]
    return { ...item, x, y, h, disabled: !p.to.length && !p.from.length }
  })
  const status =
    options.empty ??
    (model.invalid
      ? '节点标识重复'
      : empty && model.edges.length
        ? '流向中存在环路，请检查起点和终点'
        : undefined)
  return (
    <ChartFrame
      options={{ 'aria-label': '桑基图', ...options, empty: status }}
      sizeRef={ref}
      items={items}
      height={height}
      hitTest={pointer.hitTest}
      empty={empty}
    >
      {({ active }) => {
        const { lit, muted } = focusNetwork(model, active, pointer.edge)
        return (
          <svg
            className="yuani-network yuani-sankey"
            aria-hidden
            width={width}
            height={height}
            {...pointer.handlers}
          >
            {model.edges.map(({ a, b, color }, i) => {
              const key = id + '-band-' + i
              const offset = 3 * i
              const top = center + ribbons[offset],
                end = center + ribbons[offset + 1],
                h = ribbons[offset + 2]
              const left = items[a].x + bw / 2 - 1,
                right = items[b].x - bw / 2 + 1
              const mid = (left + right) / 2
              const curve = (s: number, t: number) => `M${left} ${s}C${mid} ${s} ${mid} ${t} ${right} ${t}`
              const ribbon = curve(top, end) + `v${h}C${mid} ${end + h} ${mid} ${top + h} ${left} ${top + h}Z`
              const paint = gradient && !color
              return (
                <g key={key}>
                  {paint && (
                    <defs>
                      <linearGradient id={key}>
                        <stop stopColor={colors[a]} />
                        <stop offset="1" stopColor={colors[b]} />
                      </linearGradient>
                    </defs>
                  )}
                  <path
                    data-yn-edge={i}
                    className="yn-band"
                    fill={color ?? (paint ? 'url(#' + key + ')' : colors[a])}
                    opacity={active === null ? 0.38 : lit(i) ? 0.64 : 0.19}
                    d={ribbon}
                  />
                  {lit(i) && (
                    <path
                      className="yn-flow"
                      d={curve(top + h / 2, end + h / 2)}
                      strokeWidth={Math.min(h * 0.34, 1.75)}
                    />
                  )}
                </g>
              )
            })}
            {items.map(({ x, y, h, disabled }, i) => {
              if (disabled) return null
              const p = model.points[i]
              const atLeft = p.level === 0,
                atRight = p.level === columns.length - 1
              const max = columns.length === 2 ? (step - bar) / 2 - 9 : step * 0.59 - bar / 2 - 6
              const lx = atLeft ? bw / 2 + 6 : atRight ? -bw / 2 - 6 : 0
              const anchor = atLeft ? 'start' : atRight ? 'end' : 'middle'
              const label = showLabels ? shorten(p.label, max) : ''
              const value = showValues
                ? shorten(chartValue(Math.max(p.input, p.output), { formatValue: options.formatValue }), max)
                : ''
              const tw = Math.max(textWidth(label), textWidth(value))
              const left = atLeft ? -bw / 2 : atRight ? lx - tw : -Math.max(bw, tw) / 2
              const target = atLeft || atRight ? bw + tw + 6 : Math.max(tw, bw)
              return (
                <g
                  key={p.id}
                  className="yn-node"
                  data-yn-node={i}
                  transform={'translate(' + x + ' ' + y + ')'}
                  opacity={progress * (muted(i) ? 0.78 : 1)}
                >
                  <rect
                    x={left - 2}
                    y={-Math.max(slot, h) / 2}
                    width={target + 4}
                    height={Math.max(slot, h)}
                    fill="transparent"
                  />
                  {active === i && (
                    <rect
                      className="yn-halo"
                      x={-bw / 2 - 3}
                      y={-h / 2 - 3}
                      width={bw + 6}
                      height={h + 6}
                      rx={5}
                      fill="none"
                      stroke={colors[i]}
                      strokeOpacity={0.6}
                    />
                  )}
                  <rect
                    y={-h / 2}
                    x={-bw / 2}
                    width={bw}
                    height={h}
                    rx={Math.min(4, bw / 3)}
                    fill={colors[i]}
                  />
                  {max >= 12 && (label || value) && (
                    <g className="yn-label" textAnchor={anchor}>
                      {label && (
                        <text x={lx} y={value ? -4 : 4}>
                          {label}
                        </text>
                      )}
                      {value && (
                        <text className="yn-value" x={lx} y={label ? 11 : 4}>
                          {value}
                        </text>
                      )}
                    </g>
                  )}
                </g>
              )
            })}
          </svg>
        )
      }}
    </ChartFrame>
  )
}

type Position = { x: number; y: number }
type Drag = { id: string; pointer: number; start: Position; origin: Position }
type Moved = { key: string; offsets: Map<string, Position> }

export function GraphChart({
  nodes,
  links,
  layout = 'radial',
  radius = 14,
  showLabels = true,
  directed = false,
  draggable = true,
  ...options
}: GraphChartProps) {
  const { width, height, ref } = useChartSize(options.height)
  const groupIds = new Map<string, number>()
  const groups: { name: string; color: string }[] = []
  const grouped = nodes.some((p) => p.group)
  const group = nodes.map((p) => {
    const name = p.group || '其他'
    if (!groupIds.has(name)) {
      groupIds.set(name, groups.length)
      groups.push({ name, color: p.color ?? chartColor(groups.length) })
    }
    return groupIds.get(name)!
  })
  const colors = nodes.map((p, i) => p.color ?? (grouped ? groups[group[i]].color : chartColor(i)))
  const { visible: mask, legend } = useChartLegend(groups, grouped && options.legend !== false)
  const visible = group.map((i) => mask[i])
  const model = network(nodes, links, visible)
  const pointer = useNetworkHit(model)
  const graph = graphLayout(
    model,
    visible,
    width,
    height,
    bounded(radius, 14, 5, 30),
    layout === 'radial',
    showLabels,
  )
  // Opposite vertices on a radial layout would otherwise draw their edge
  // straight through the hub, making it look like two unrelated links.
  const bends = bendEdges(model)
  if (layout === 'radial' && visible.filter(Boolean).length > 2) {
    for (const [index, { a, b }] of model.edges.entries()) {
      const p = graph.layout[a],
        q = graph.layout[b]
      if (Math.hypot(p.x + q.x, p.y + q.y) < 0.01) {
        const offset = Math.min(88, 0.36 * Math.min(width, height))
        bends[index] += bends[index] === 0 ? (p.x < 0 ? -1 : 1) * offset : Math.sign(bends[index]) * offset
      }
    }
  }
  const widths = useChartTween(
    model.edges.map((edge) => 1 + Math.sqrt(edge.value / model.largest) * 3),
    options.animated,
    ref,
  )
  const positions = useChartTween(
    graph.layout.flatMap((p) => [p.x, p.y, p.r]),
    options.animated,
    ref,
  )
  const key = JSON.stringify([layout, nodes.map((p) => p.id), visible])
  const [moved, move] = useState<Moved>()
  const [drag, setDrag] = useState<Drag>()
  const offsets = moved?.key === key && draggable ? moved.offsets : undefined
  const items = nodeItems(model, pointer.edge, colors, options, !directed).map((item, i) => {
    const offset = offsets?.get(nodes[i].id)
    const x = offset ? offset.x * width : width / 2 + positions[3 * i]
    const y = offset ? offset.y * height : (height - graph.room) / 2 + positions[3 * i + 1]
    return {
      ...item,
      disabled: !visible[i],
      x: bounded(x, 0, graph.padX, width - graph.padX),
      y: bounded(y, 0, graph.padY, height - graph.padY - graph.room),
      r: positions[3 * i + 2],
    }
  })
  function position(e: PointerEvent<SVGGElement>) {
    const bounds = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    return {
      x: (width * (e.clientX - bounds.left)) / bounds.width,
      y: (height * (e.clientY - bounds.top)) / bounds.height,
    }
  }
  function grab(e: PointerEvent<SVGGElement>, i: number) {
    if (!draggable || !e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id: nodes[i].id, pointer: e.pointerId, start: position(e), origin: items[i] })
  }
  function update(e: PointerEvent<SVGGElement>) {
    if (!draggable || !drag || drag.pointer !== e.pointerId) return
    const p = position(e)
    const x = drag.origin.x + p.x - drag.start.x,
      y = drag.origin.y + p.y - drag.start.y
    if (!offsets?.has(drag.id) && Math.hypot(x - drag.origin.x, y - drag.origin.y) < 3) return
    const next = new Map(offsets)
    next.set(drag.id, { x: x / width, y: y / height })
    move({ key, offsets: next })
  }
  function release(e: PointerEvent<SVGGElement>) {
    if (e.pointerId === drag?.pointer) setDrag(undefined)
  }
  const controls = (
    <>
      {legend}
      {offsets && (
        <button type="button" className="yn-restore" onClick={() => move(undefined)}>
          <RotateCcw aria-hidden size={13} />
          还原节点位置
        </button>
      )}
    </>
  )
  return (
    <ChartFrame
      options={{
        'aria-label': '关系图',
        ...options,
        empty: options.empty ?? (model.invalid ? '节点标识重复' : undefined),
      }}
      sizeRef={ref}
      height={height}
      items={items}
      legend={controls}
      hitTest={pointer.hitTest}
      empty={model.invalid}
    >
      {({ active }) => {
        const { lit, muted } = focusNetwork(model, active, pointer.edge)
        return (
          <svg
            className="yuani-network yuani-graph"
            width={width}
            height={height}
            aria-hidden
            {...pointer.handlers}
          >
            {model.edges.map(({ a, b, color }, i) => {
              const from = items[a],
                to = items[b]
              const dx = to.x - from.x,
                dy = to.y - from.y,
                distance = Math.hypot(dx, dy)
              if (distance < from.r + to.r + 8) return null
              const x = (from.x + to.x) / 2 - (dy * bends[i]) / distance,
                y = (from.y + to.y) / 2 + (dx * bends[i]) / distance
              const angle = Math.atan2(to.y - y, to.x - x)
              const endX = to.x - (to.r + 4) * Math.cos(angle),
                endY = to.y - (to.r + 4) * Math.sin(angle)
              const path = `M${from.x} ${from.y}Q${x} ${y} ${endX} ${endY}`
              const ink = color ?? colors[a]
              const thickness = widths[i]
              return (
                <g
                  key={i}
                  className="yn-link"
                  data-yn-edge={i}
                  opacity={active === null ? 0.6 : lit(i) ? 1 : 0.24}
                  fill={ink}
                >
                  <path d={path} stroke="transparent" strokeWidth={12} fill="none" />
                  <path d={path} stroke={ink} strokeWidth={thickness} fill="none" strokeLinecap="round" />
                  {lit(i) && <path d={path} className="yn-flow" strokeWidth={thickness * 0.5} />}
                  {directed && (
                    <path
                      d="M1 0L-8 -4V4Z"
                      transform={
                        'translate(' + endX + ' ' + endY + ') rotate(' + (angle * 180) / Math.PI + ')'
                      }
                    />
                  )}
                </g>
              )
            })}
            {items.map(({ x, y, r, disabled }, i) => {
              if (disabled) return null
              const color = colors[i]
              const available = Math.min(96, 2 * Math.min(x, width - x) - 4)
              return (
                <g
                  key={nodes[i].id}
                  data-yn-node={i}
                  transform={'translate(' + x + ' ' + y + ')'}
                  className="yn-node"
                  data-draggable={draggable}
                  data-moving={drag?.id === nodes[i].id}
                  opacity={muted(i) ? 0.77 : 1}
                  onPointerDown={(e) => grab(e, i)}
                  onPointerMove={update}
                  onPointerUp={release}
                  onPointerCancel={release}
                  onLostPointerCapture={release}
                >
                  <circle r={Math.max(18, r + 7)} fill="transparent" />
                  {i === active && (
                    <circle
                      className="yn-halo"
                      r={r + 5}
                      fill={color}
                      fillOpacity={0.13}
                      stroke={color}
                      strokeWidth={1.4}
                    />
                  )}
                  <circle r={r + 1} fill={color} stroke="var(--yuani-surface)" strokeWidth={2} />
                  <circle r={r * 0.37} fill="var(--yuani-surface)" opacity={0.95} />
                  {showLabels && (
                    <text textAnchor="middle" y={r + 17} className="yn-label">
                      {shorten(nodes[i].label, available)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )
      }}
    </ChartFrame>
  )
}
