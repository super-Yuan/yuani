import { useState } from 'react'
import { Check, Diamond, Link2, Play, X } from 'lucide-react'
import { DiagramCanvas, type DiagramOptions } from './DiagramCanvas.tsx'
import type { DiagramEdge, DiagramNode } from './diagramGeometry.ts'

/** Node centers are in unscaled canvas pixels. IDs must be unique. */
export type FlowNode = Omit<DiagramNode, 'kind' | 'expanded'> & {
  kind?: 'step' | 'start' | 'end' | 'branch'
}
export type FlowEdge = DiagramEdge
export type FlowchartProps = DiagramOptions & {
  nodes: readonly FlowNode[]
  edges: readonly FlowEdge[]
  onNodesChange?: (nodes: FlowNode[]) => void
  onEdgesChange?: (edges: FlowEdge[]) => void
  snap?: number
}

const defaults = {
  step: { icon: undefined, color: 'var(--yuani-primary)' },
  start: { icon: <Play size={15} />, color: 'var(--yuani-primary)' },
  branch: { icon: <Diamond size={15} />, color: 'var(--yuani-warning-text)' },
  end: { icon: <Check size={16} />, color: 'var(--yuani-success-text)' },
}

export function Flowchart({
  nodes,
  edges,
  selected,
  defaultSelected,
  onSelect,
  onNodesChange,
  onEdgesChange,
  ...props
}: FlowchartProps) {
  const [local, choose] = useState(defaultSelected)
  const [source, link] = useState<string>()
  const current = nodes.find((node) => node.id === (selected ?? local)) ?? nodes[0]
  const from = onEdgesChange && props.toolbar !== false ? nodes.find((node) => node.id === source) : undefined
  function select(id: string) {
    if (from && onEdgesChange) {
      link(undefined)
      if (from.id === id) return
      const next = edges.filter((edge) => edge.from !== from.id || edge.to !== id)
      if (next.length === edges.length) next.push({ from: from.id, to: id })
      onEdgesChange(next)
    }
    if (selected === undefined) choose(id)
    onSelect?.(id)
  }
  return (
    <DiagramCanvas
      aria-label="流程图"
      {...props}
      nodes={nodes.map((node) => ({ ...defaults[node.kind ?? 'step'], ...node }))}
      edges={edges}
      selected={from?.id ?? current?.id}
      onSelect={select}
      onCancel={() => link(undefined)}
      onMove={
        onNodesChange &&
        ((id, position) => {
          onNodesChange(nodes.map((node) => (node.id === id ? { ...node, ...position } : node)))
        })
      }
      tools={
        onEdgesChange &&
        current && (
          <button type="button" aria-pressed={!!from} onClick={() => link(from ? undefined : current.id)}>
            {from ? <X size={15} aria-hidden /> : <Link2 size={15} aria-hidden />}
            {from ? '取消连线' : '连线'}
          </button>
        )
      }
      message={from && <>从「{from.label}」选择终点。选择已有的终点可断开连线。</>}
    />
  )
}
