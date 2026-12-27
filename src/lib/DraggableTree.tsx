import { useState } from 'react'
import { FileText, Folder, FolderOpen } from 'lucide-react'
import { DragRows, type DragRow, type DragOptions } from './SortableList.tsx'
import type { TreeNode } from './Tree.tsx'

export type DraggableTreeProps = DragOptions & {
  items: readonly TreeNode[]
  onChange: (items: TreeNode[]) => void
  expanded?: readonly string[]
  defaultExpanded?: readonly string[]
  onExpandedChange?: (keys: string[]) => void
}

export function DraggableTree({
  items,
  onChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  className,
  ...props
}: DraggableTreeProps) {
  const [branches, setBranches] = useState(defaultExpanded)
  const opened = new Set(expanded ?? branches)
  const rows: DragRow[] = []
  function visit(nodes: readonly TreeNode[], level: number, parent?: string) {
    nodes.forEach((node, index) => {
      const isFolder = node.children !== undefined
      const open = isFolder && !!node.children?.length && opened.has(node.value)
      const Icon = isFolder ? (open ? FolderOpen : Folder) : FileText
      rows.push({
        id: node.value,
        label: node.label,
        parent,
        index,
        level,
        size: nodes.length,
        childCount: node.children?.length,
        expanded: node.children?.length ? open : undefined,
        disabled: node.disabled,
        body: (
          <div className="yuani-drag-name" data-folder={isFolder || undefined}>
            <span aria-hidden>{node.icon ?? <Icon size={16} />}</span>
            <span>{node.label}</span>
            {isFolder && <small>{node.children!.length}</small>}
          </div>
        ),
      })
      if (open) visit(node.children!, level + 1, node.value)
    })
  }
  visit(items, 1)
  function changeOpen(id: string, open: boolean) {
    if (open === opened.has(id)) return
    const next = new Set(opened)
    if (open) next.add(id)
    else next.delete(id)
    const keys = [...next]
    if (expanded === undefined) setBranches(keys)
    onExpandedChange?.(keys)
  }
  return (
    <DragRows
      {...props}
      className={['yuani-draggable-tree', className].filter(Boolean).join(' ')}
      rows={rows}
      onToggle={(id) => changeOpen(id, !opened.has(id))}
      onMove={(from, to) => {
        // Copy only the two affected ancestor trails. Indexes stay stable until both
        // parent arrays are located, even when a subtree changes levels.
        const next = [...items]
        const children = new Map<string | undefined, TreeNode[]>([[undefined, next]])
        const lookup = new Map(rows.map((row) => [row.id, row]))
        function list(parent?: string): TreeNode[] {
          const known = children.get(parent)
          if (known) return known
          const row = lookup.get(parent!)!
          const siblings = list(row.parent)
          const node = siblings[row.index]
          const copy = [...node.children!]
          siblings[row.index] = { ...node, children: copy }
          children.set(parent, copy)
          return copy
        }
        const original = list(from.parent)
        const target = list(to.parent)
        const [item] = original.splice(from.index, 1)
        target.splice(to.index, 0, item)
        onChange(next)
        if (to.parent !== undefined) changeOpen(to.parent, true)
      }}
    />
  )
}
