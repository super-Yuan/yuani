import { useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { DiagramCanvas, type DiagramOptions } from './DiagramCanvas.tsx'
import type { DiagramEdge, DiagramNode, Orientation } from './diagramGeometry.ts'

export type MindNode = {
  id: string
  label: string
  icon?: ReactNode
  color?: string
  children?: readonly MindNode[]
}
export type MindMapProps = DiagramOptions & {
  root: MindNode
  direction?: Orientation
  collapsed?: readonly string[]
  defaultCollapsed?: readonly string[]
  onCollapsedChange?: (ids: string[]) => void
  onAdd?: (parentId: string) => void
}

// Each visible leaf owns one lane. A parent sits halfway between its outer children.
function layout(root: MindNode, folded: Set<string>, direction: Orientation) {
  const nodes: DiagramNode[] = []
  const edges: DiagramEdge[] = []
  const seen = new Set<string>()
  let lane = 0
  function place(node: MindNode, depth: number, inherited: string): number {
    const { id, label, children, icon, color } = node
    seen.add(id)
    const expanded = children?.length ? !folded.has(id) : undefined
    const kind = !depth ? 'root' : depth === 1 ? 'topic' : 'leaf'
    const entry: DiagramNode = { id, label, icon, kind, color: color ?? inherited, x: 0, y: 0, expanded }
    nodes.push(entry)
    const lanes: number[] = []
    if (expanded)
      children?.forEach((child, i) => {
        if (seen.has(child.id)) return
        edges.push({ from: id, to: child.id })
        const branchColor = 'var(--yuani-chart-' + (((i + 1) % 6) + 1) + ')'
        lanes.push(place(child, depth + 1, depth ? entry.color! : branchColor))
      })
    const center = lanes.length ? (lanes[0] + lanes[lanes.length - 1]) / 2 : lane++
    entry.x = direction === 'down' ? center * 130 : depth * 156
    entry.y = direction === 'down' ? depth * 96 : center * 62
    return center
  }
  place(root, 0, 'var(--yuani-primary)')
  return { nodes, edges }
}

export function MindMap({
  root,
  direction = 'right',
  collapsed,
  defaultCollapsed = [],
  onCollapsedChange,
  selected,
  defaultSelected,
  onSelect,
  onAdd,
  ...props
}: MindMapProps) {
  const [local, choose] = useState(defaultSelected)
  const [closed, fold] = useState(defaultCollapsed)
  const folded = new Set(collapsed ?? closed)
  const { nodes, edges } = layout(root, folded, direction)
  const current = nodes.find((node) => node.id === (selected ?? local)) ?? nodes[0]
  function toggle(id: string) {
    if (folded.has(id)) folded.delete(id)
    else folded.add(id)
    const ids = [...folded]
    if (collapsed === undefined) fold(ids)
    onCollapsedChange?.(ids)
    if (!layout(root, folded, direction).nodes.some((n) => n.id === current.id)) select(id)
  }
  function select(id: string) {
    if (selected === undefined) choose(id)
    onSelect?.(id)
  }
  return (
    <DiagramCanvas
      aria-label="思维导图"
      {...props}
      nodes={nodes}
      edges={edges}
      direction={direction}
      selected={current.id}
      onSelect={select}
      onToggle={toggle}
      tools={
        onAdd && (
          <button
            type="button"
            onClick={() => {
              if (folded.has(current.id)) toggle(current.id)
              onAdd(current.id)
            }}
          >
            <Plus size={15} aria-hidden /> 添加分支
          </button>
        )
      }
    />
  )
}
