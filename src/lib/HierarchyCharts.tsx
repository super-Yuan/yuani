import { useMemo, useState } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import {
  ChartFrame,
  chartValue,
  useChartLegend,
  useChartSize,
  useChartTween,
  type ChartOptions,
  type ChartItem,
} from './ChartFrame.tsx'
import { shorten, textWidth } from './cartesianGeometry.ts'
import {
  hierarchy,
  ancestors,
  bound,
  treemap,
  sunburst,
  tau,
  polar,
  sector,
  type HierarchyNode,
  type Branch,
} from './hierarchyGeometry.ts'

export type { HierarchyNode } from './hierarchyGeometry.ts'

type HierarchyProps = ChartOptions & {
  data: readonly HierarchyNode[]
  drillable?: boolean
  /** Original preorder index of the new root, or null when returning to the top. */
  onDrill?: (index: number | null) => void
  maxDepth?: number
  gap?: number
  showLabels?: boolean
}
export type TreemapChartProps = HierarchyProps & {
  radius?: number
  showValues?: boolean
}
export type SunburstChartProps = HierarchyProps & {
  /** Empty centre as a fraction of the outer radius. */
  innerRadius?: number
  centerLabel?: string
  /** Clockwise degrees from twelve o'clock. */
  startAngle?: number
}

export function TreemapChart(props: TreemapChartProps) {
  return <HierarchyChart {...props} radial={false} />
}
export function SunburstChart(props: SunburstChartProps) {
  return <HierarchyChart {...props} radial />
}

function percent(part: number) {
  if (part < 0.001) return '<0.1%'
  if (part > 0.999 && part < 1) return '>99.9%'
  return +(100 * part).toFixed(1) + '%'
}
function tint(color: string, pct: number, other = 'var(--yuani-surface)') {
  return 'color-mix(in srgb, ' + color + ' ' + pct + '%, ' + other + ')'
}
const contains = (a: Branch, b: Branch) => a.index <= b.index && b.index < a.end

function Trail({
  focus,
  drill,
  total,
}: {
  focus: Branch | null
  drill: (node: Branch | null) => void
  total: string
}) {
  const path = [null, ...ancestors(focus)]
  return (
    <div className="yh-trail" role="group" aria-label="浏览层级">
      <button
        type="button"
        onClick={() => drill(focus?.parent ?? null)}
        disabled={!focus}
        aria-label="返回上一级"
      >
        <ArrowLeft size={16} aria-hidden />
      </button>
      <div className="yh-path">
        {path.map((item, i) => {
          const title = item?.label ?? '全部'
          return (
            <span key={item?.index ?? 'root'}>
              {i > 0 && <ChevronRight size={13} aria-hidden />}
              {item === focus ? (
                <b aria-current="location">{title}</b>
              ) : (
                <button type="button" onClick={() => drill(item)}>
                  {title}
                </button>
              )}
            </span>
          )
        })}
      </div>
      <span className="yh-total">合计 {total}</span>
    </div>
  )
}

type Mark = {
  node: Branch
  a: number
  b: number
  c: number
  d: number
  level: number
  header: number
  active: boolean
  dim: boolean
  showLabels: boolean
  expand: boolean
}
function Tile({
  node,
  a: x,
  b: y,
  c: w,
  d: h,
  level,
  header,
  active,
  dim,
  showLabels,
  expand,
  showValues,
  radius,
  value,
}: Mark & { radius: number; value: string; showValues: boolean }) {
  if (w < 0.1 || h < 0.1) return null
  const fill = tint(node.color, header ? 12 : 44 - ((node.order * 7 + level * 3) % 23))
  const stroke = active ? tint(node.color, 82, 'var(--yuani-text)') : header ? tint(node.color, 28) : 'none'
  const ink = tint(node.color, 36, 'var(--yuani-text)')
  const chevron = expand && w > 50
  const space = w - (header ? 18 : w < 52 ? 7 : 10) - (chevron ? 14 : 0)
  const label = showLabels && space >= 24 ? shorten(node.label, space) : ''
  const display = showValues && textWidth(value) < space - (header && label ? textWidth(label) + 12 : 0)
  const detail = display && (!label || h >= 42 || header > 0)
  const top = header ? 14 : h / 2
  const font = w > 125 && h > 78 ? 16 : 13
  return (
    <g className="yh-mark" data-dim={dim} data-active={active} transform={'translate(' + x + ' ' + y + ')'}>
      <rect
        width={w}
        height={h}
        rx={Math.min(w / 2, h / 2, radius)}
        fill={fill}
        stroke={stroke}
        strokeWidth={active ? 2 : 1}
      />
      {h >= 21 && (header === 0 || header >= 21) && (
        <g className="yh-type" fill={ink}>
          {label && (
            <text
              x={header ? 9 : w / 2}
              y={top + (detail && !header ? -6 : 4)}
              textAnchor={header ? 'start' : 'middle'}
              fontWeight={620}
              fontSize={12}
            >
              {label}
            </text>
          )}
          {detail && (
            <text
              x={header ? w - (chevron ? 23 : 9) : w / 2}
              y={top + (label && !header ? 14 : 4)}
              textAnchor={header ? 'end' : 'middle'}
              fontSize={header ? 12 : font}
              fontWeight={header ? 500 : 650}
              fill="var(--yuani-text)"
            >
              {value}
            </text>
          )}
          {chevron && (
            <path
              d={`M${w - 14} 10l4 4-4 4`}
              stroke={ink}
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
        </g>
      )}
    </g>
  )
}

function Wedge({
  node,
  a: start,
  b: end,
  c: inside,
  d: outside,
  level,
  active,
  dim,
  showLabels,
  gap,
}: Mark & { gap: number }) {
  const mid = (start + end) / 2
  const radius = (inside + outside) / 2
  const arc = end - start
  if (arc <= 1e-7 || outside <= 0) return null
  const [x, y] = polar(mid, radius)
  const thickness = outside - inside
  const padding = Math.min(gap, thickness * 0.26, radius * arc * 0.19)
  const width = Math.min(
    2 * radius * Math.sin(Math.min(arc, Math.PI) / 2) - padding - 7,
    Math.sqrt(Math.max(0, (outside - 10) ** 2 - radius ** 2)) * 2,
  )
  const label = showLabels && width >= 24 && thickness - padding > 17 ? shorten(node.label, width) : ''
  const rot = (mid / tau) * 360 + (Math.cos(mid) < 0 ? 180 : 0)
  const fill =
    level === 1
      ? tint(node.color, 68, '#0f1c39')
      : tint(node.color, Math.max(19, 59 - level * 7 - ((node.order * 11) % 17)))
  return (
    <g className="yh-mark" data-dim={dim} data-active={active}>
      <path
        d={sector(start, end, inside, outside)}
        fill={fill}
        stroke="var(--yuani-surface)"
        strokeWidth={padding}
        strokeLinejoin="round"
      />
      {label && (
        <text
          className="yh-type"
          transform={`translate(${x} ${y}) rotate(${rot})`}
          y={4}
          textAnchor="middle"
          fill={level === 1 ? '#fff' : '#142437'}
          fontSize={12}
          fontWeight={580}
        >
          {label}
        </text>
      )}
      {active && outside > 1 && (
        <path
          className="yh-ring"
          d={sector(start, end, Math.max(0, outside - 3.5), outside - 0.7)}
          fill={tint(node.color, 72, 'var(--yuani-text)')}
        />
      )}
    </g>
  )
}

function HierarchyChart({
  radial,
  data,
  drillable = true,
  onDrill,
  maxDepth = 3,
  gap,
  showLabels = true,
  radius = 8,
  showValues = true,
  innerRadius = 0.36,
  startAngle = 0,
  centerLabel = '总计',
  ...options
}: TreemapChartProps & SunburstChartProps & { radial: boolean }) {
  const { width, height, ref } = useChartSize(options.height)
  const { nodes, roots } = useMemo(() => hierarchy(data), [data])
  const [opened, open] = useState<{ index: number; label: string } | null>(null)
  const candidate = opened && nodes[opened.index]
  const focus =
    drillable && candidate?.children.length && candidate.value && candidate.label === opened?.label
      ? candidate
      : null
  function drill(node: Branch | null) {
    open(node ? { index: node.index, label: node.label } : null)
    onDrill?.(node?.index ?? null)
  }
  const group = focus?.children ?? roots
  const { legend, visible } = useChartLegend(
    group.map((node) => ({
      name: node.label,
      color: node.color,
      value: chartValue(node.value, options),
      disabled: !node.value,
    })),
    options.legend,
  )
  const shown = group.filter((_, i) => visible[i])
  const total = shown.reduce((sum, node) => sum + node.value, 0)
  const empty = total <= 0 || !Number.isFinite(total)
  const gutter = bound(gap ?? NaN, 0, 12, radial ? 2 : 4)
  const plot = {
    count: nodes.length,
    roots: empty ? [] : shown,
    total,
    depth: Math.floor(bound(maxDepth, 1, 6, 3)),
    gap: gutter,
    width,
    height,
  }
  const layout = radial
    ? sunburst(
        plot,
        bound(innerRadius, 0, 0.72, 0.36),
        Number.isFinite(startAngle) ? ((startAngle % 360) / 360) * tau : 0,
      )
    : treemap(plot, showLabels || showValues || drillable)
  const boxes = useChartTween(layout.positions, options.animated, ref)
  const entries = nodes.map((node) => {
    const k = node.index * 4
    const [a, b, c, d] = [boxes[k], boxes[k + 1], boxes[k + 2], boxes[k + 3]]
    const level = layout.depth[node.index],
      header = layout.headers[node.index]
    const expand = drillable && node.children.length > 0
    return { node, a, b, c, d, level, header, expand, showLabels }
  })
  const marks = entries.filter((e) => e.level)
  const items: ChartItem[] = entries.map(({ node, a, b, c, d, level, header, expand }) => {
    if (!level) return { disabled: true, x: 0, y: 0, label: node.label, rows: [] }
    const [dx, dy] = radial ? polar((a + b) / 2, (c + d) / 2) : [a + c / 2, b + (header || d) / 2]
    const path = ancestors(node)
      .slice(-level)
      .map((el) => el.label)
      .join(' / ')
    return {
      label: path,
      x: dx + width / 2,
      y: dy + height / 2,
      rows: [
        { name: '数值', color: node.color, value: chartValue(node.value, options) },
        { name: '占当前合计', value: percent(node.value / total) },
        ...(expand ? [{ name: '分组', value: '可展开' }] : []),
      ],
    }
  })
  function hitTest(px: number, py: number) {
    const x = px - width / 2,
      y = py - height / 2
    const distance = Math.hypot(x, y),
      angle = Math.atan2(x, -y)
    for (let i = marks.length - 1; i >= 0; i--) {
      const { a, b, c, d, node } = marks[i]
      if (
        radial
          ? distance >= c && distance <= d && (angle - a + tau * 3) % tau < b - a
          : x >= a && x <= a + c && y >= b && y <= b + d
      )
        return node.index
    }
    return null
  }
  function select(index: number) {
    options.onSelect?.(index)
    if (entries[index].expand) drill(nodes[index])
  }
  const trail = drillable && (focus || roots.some((b) => b.children.length)) && (
    <Trail focus={focus} drill={drill} total={chartValue(total, options)} />
  )
  const hole = radial && marks.length ? marks[0].c : 0
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      items={items}
      options={{ 'aria-label': radial ? '旭日图' : '树形图', ...options, onSelect: select }}
      empty={empty}
      hitTest={hitTest}
      legend={
        <>
          {trail}
          {legend}
        </>
      }
    >
      {({ active }) => {
        const current = active === null ? null : nodes[active]
        const value = chartValue(current?.value ?? total, options)
        const title = current?.label ?? focus?.label ?? centerLabel
        const font = bound((hole * 1.78 * 12) / Math.max(1, textWidth(value)), 12, 21, 14)
        return (
          <svg
            width={width}
            height={height}
            aria-hidden
            className={radial ? 'yuani-sunburst' : 'yuani-treemap'}
          >
            <g transform={'translate(' + width / 2 + ' ' + height / 2 + ')'}>
              {marks.map((entry) => {
                const node = entry.node
                const dim = !!current && !contains(node, current) && !contains(current, node)
                const mark = { ...entry, active: active === node.index, dim }
                return radial ? (
                  <Wedge key={node.index} {...mark} gap={gutter} />
                ) : (
                  <Tile
                    key={node.index}
                    {...mark}
                    radius={bound(radius, 0, 32, 8)}
                    value={chartValue(node.value, options)}
                    showValues={showValues}
                  />
                )
              })}
              {hole >= 30 && (
                <g key={active ?? 'total'} className="yh-center" textAnchor="middle">
                  <text y="-5" fontSize={12} fill="var(--yuani-muted)">
                    {shorten(title, hole * 1.69)}
                  </text>
                  <text y={font * 0.9} fontSize={font} fontWeight={660} fill="var(--yuani-text)">
                    {shorten(value, (hole * 1.78 * 12) / font)}
                  </text>
                </g>
              )}
            </g>
          </svg>
        )
      }}
    </ChartFrame>
  )
}
