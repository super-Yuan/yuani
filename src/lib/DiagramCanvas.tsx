import { useId, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react'
import { Minus, Plus, Scan } from 'lucide-react'
import {
  box,
  curve,
  type DiagramEdge,
  type DiagramNode,
  type Orientation,
  type Point,
} from './diagramGeometry.ts'
import { useDiagramView } from './useDiagramView.ts'

export type DiagramOptions = Pick<
  ComponentPropsWithoutRef<'div'>,
  'id' | 'style' | 'className' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  height?: number
  animated?: boolean
  grid?: boolean
  toolbar?: boolean
  selected?: string
  defaultSelected?: string
  onSelect?: (id: string) => void
}
type Graph = {
  nodes: readonly DiagramNode[]
  edges: readonly DiagramEdge[]
  direction?: Orientation
  selected?: string
}
type CanvasProps = Graph &
  Omit<DiagramOptions, 'defaultSelected'> & {
    snap?: number
    onMove?: (id: string, position: Point) => void
    onToggle?: (id: string) => void
    onCancel?: () => void
    tools?: ReactNode
    message?: ReactNode
  }

function Connections({ nodes, edges, direction, selected, nodeHeight }: Graph & { nodeHeight: number }) {
  const lookup = new Map(nodes.map((n) => [n.id, n]))
  return (
    <svg className="yuani-graph-connections" aria-hidden width="1" height="1">
      {edges.map(({ from, to, label }, i) => {
        const a = lookup.get(from),
          b = lookup.get(to)
        if (!a || !b || a === b) return null
        const { d, arrow, x, y } = curve(a, b, direction, nodeHeight)
        const active = selected === from || selected === to
        return (
          <g
            key={JSON.stringify([from, to])}
            data-active={active || undefined}
            style={{ color: direction ? b.color : undefined }}
          >
            <path className="yuani-graph-line" d={d} fill="none" stroke="currentColor" />
            {active && (
              <path
                key={selected}
                className="yuani-graph-pulse"
                fill="none"
                stroke="currentColor"
                pathLength="100"
                d={d}
                style={{ animationDelay: (i % 3) * 45 + 'ms' }}
              />
            )}
            {arrow && <path className="yuani-graph-arrow" d={arrow} fill="none" stroke="currentColor" />}
            {label && (
              <text textAnchor="middle" dominantBaseline="central" transform={'translate(' + x + ' ' + y + ')'}>
                {label}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function DiagramCanvas({
  nodes,
  edges,
  selected,
  onSelect,
  direction,
  message,
  tools,
  onMove,
  onToggle,
  onCancel,
  snap = 8,
  height = 280,
  toolbar = true,
  animated = true,
  grid = true,
  className,
  ...props
}: CanvasProps) {
  const h = Number.isFinite(height) ? Math.max(128, height) : 280
  const id = useId()
  const controls = useDiagramView(nodes, h, snap, onMove)
  const { view, stage, preview, panning, zoom, reset } = controls
  // Keep labels readable when fitting a wide graph into a phone or sidebar.
  const compact = view.zoom < 0.8
  const nodeHeight = compact ? 54 : box.h
  const spacing = Math.max(12, 16 * view.zoom)
  const visible = preview ? nodes.map((n) => (n.id === preview.id ? { ...n, ...preview } : n)) : nodes
  const lookup = new Map(nodes.map((n) => [n.id, n.label]))
  const related = new Map<string, string[]>()
  for (const { from, to, label } of edges) {
    if (from === to || !lookup.has(to)) continue
    if (!related.has(from)) related.set(from, [])
    related.get(from)!.push((label ? label + ' → ' : '') + lookup.get(to))
  }
  const dx = -view.x * view.zoom,
    dy = -view.y * view.zoom
  return (
    <div
      {...props}
      role="group"
      className={['yuani-graph', direction ? 'yuani-mind-map' : 'yuani-flowchart', className]
        .filter(Boolean)
        .join(' ')}
      data-direction={direction}
      data-animated={animated || undefined}
      data-interacting={!!preview || panning || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel?.()
      }}
    >
      <div
        className="yuani-graph-stage"
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label="图形画布"
        aria-describedby={id}
        data-grid={grid || undefined}
        data-compact={compact || undefined}
        style={{
          height: h,
          backgroundPosition: 'calc(50% + ' + dx + 'px) calc(50% + ' + dy + 'px)',
          backgroundSize: spacing + 'px ' + spacing + 'px',
        }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) controls.start(e)
        }}
        onPointerMove={controls.update}
        onPointerUp={(e) => controls.end(e, true)}
        onLostPointerCapture={(e) => controls.end(e, false)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget) controls.keys(e)
        }}
      >
        <span hidden id={id}>
          拖动画布或按方向键平移，加减号缩放，Home 键适应画布。
          {onMove && '拖动节点或按方向键移动，按住 Shift 加速。'}
        </span>
        {!nodes.length && <span role="status">暂无节点</span>}
        <div
          className="yuani-graph-plane"
          style={{
            transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + view.zoom + ')',
            fontSize: compact ? Math.min(24, 12 / view.zoom) : undefined,
          }}
        >
          <Connections
            nodes={visible}
            edges={edges}
            selected={selected}
            direction={direction}
            nodeHeight={nodeHeight}
          />
          {visible.map((node, index) => {
            const { id: key, label, x, y, expanded, color } = node
            const targets = related.get(key)
            const desc = id + '-' + index
            const active = key === selected
            return (
              <div
                className="yuani-graph-node"
                key={key}
                data-kind={node.kind}
                data-dragging={preview?.id === key || undefined}
                data-active={active || undefined}
                style={
                  {
                    width: box.w,
                    height: nodeHeight,
                    transform: 'translate(' + (x - box.w / 2) + 'px,' + (y - nodeHeight / 2) + 'px)',
                    '--node-color': color,
                    '--node-delay': Math.min(index * 28, 180) + 'ms',
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  className="yuani-graph-label"
                  aria-label={label}
                  aria-pressed={active}
                  aria-describedby={targets ? desc : undefined}
                  data-movable={onMove ? '' : undefined}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) controls.reveal(node)
                  }}
                  onKeyDown={(e) => controls.keys(e, node)}
                  onPointerDown={(e) => controls.start(e, node)}
                  onClick={(e) => {
                    if (!e.detail || !controls.moved.current) onSelect?.(key)
                  }}
                >
                  {node.icon && <span aria-hidden>{node.icon}</span>}
                  <span>{label}</span>
                </button>
                {targets && (
                  <span hidden id={desc}>
                    {direction ? '分支' : '流向'} {targets.join('，')}
                  </span>
                )}
                {expanded !== undefined && (
                  <button
                    type="button"
                    className="yuani-graph-fold"
                    aria-expanded={expanded}
                    aria-label={(expanded ? '收起' : '展开') + label}
                    onFocus={() => controls.reveal(node)}
                    onClick={() => onToggle?.(key)}
                  >
                    <Plus aria-hidden size={15} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {toolbar && (
        <div className="yuani-graph-toolbar">
          <div>
            <button type="button" aria-label="缩小" disabled={view.zoom <= 0.1} onClick={() => zoom(0.8)}>
              <Minus size={16} aria-hidden />
            </button>
            <span>{Math.round(view.zoom * 100)}%</span>
            <button type="button" aria-label="放大" disabled={view.zoom >= 3} onClick={() => zoom(1.25)}>
              <Plus size={16} aria-hidden />
            </button>
            <button type="button" aria-label="适应画布" title="适应画布" onClick={reset}>
              <Scan size={16} aria-hidden />
            </button>
          </div>
          {tools}
        </div>
      )}
      {message && (
        <div role="status" className="yuani-graph-message">
          {message}
        </div>
      )}
    </div>
  )
}
