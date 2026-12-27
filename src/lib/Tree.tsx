import { useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react'

import { TreeEditor } from './TreeEditor.tsx'
import { matchTreeLabel } from './treeProjection.ts'

export type TreeNode = {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  lazy?: boolean
  children?: readonly TreeNode[]
}

type BasicTreeProps = Pick<
  ComponentPropsWithoutRef<'div'>,
  'className' | 'id' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  items: readonly TreeNode[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  expanded?: readonly string[]
  defaultExpanded?: readonly string[]
  onExpandedChange?: (values: string[]) => void
  disabled?: boolean
}

export type TreeProps = BasicTreeProps & {
  loadChildren?: (node: TreeNode, signal: AbortSignal) => Promise<readonly TreeNode[]>
  onLoadError?: (error: unknown, node: TreeNode) => void
  searchable?: boolean
  searchPlaceholder?: string
  filterNode?: (node: TreeNode, query: string) => boolean
  onSearch?: (query: string) => void
  renderLabel?: (node: TreeNode, open: boolean) => ReactNode
  leafOnly?: boolean
  virtual?: boolean
  height?: number
  editable?: boolean
  copyable?: boolean
  onItemsChange?: (items: TreeNode[]) => void
}

export function Tree(props: TreeProps) {
  const {
    loadChildren,
    onLoadError: _error,
    searchable,
    searchPlaceholder: _placeholder,
    onSearch: _search,
    filterNode: _filter,
    leafOnly,
    virtual,
    height: _height,
    editable,
    copyable,
    onItemsChange: _change,
    ...basic
  } = props
  if (loadChildren || virtual || editable || copyable || searchable || leafOnly || basic.renderLabel)
    return <TreeEditor {...props} />
  return <TreeSurface {...basic} />
}

// All tree presentations share the visible keyboard order and one roving
// tab stop. Custom rows separate expansion from selection.
type SurfaceProps = BasicTreeProps & {
  renderLabel?: (node: TreeNode, open: boolean) => ReactNode
  checked?: (node: TreeNode) => boolean | 'mixed'
}

export function TreeSurface({
  items,
  value,
  defaultValue,
  onChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  disabled,
  className,
  renderLabel,
  checked,
  ...props
}: SurfaceProps) {
  const [local, setLocal] = useState(defaultValue)
  const [branches, setBranches] = useState(defaultExpanded)
  const [focus, setFocus] = useState<string>()
  const rows = useRef(new Map<string, HTMLDivElement>())
  const search = useRef({ text: '', at: 0 })
  const selected = value ?? local
  const open = new Set(expanded ?? branches)

  // Keyboard order must follow visible nodes, including after a controlled collapse.
  const visible: TreeNode[] = []
  function visit(nodes: readonly TreeNode[]) {
    for (const node of nodes) {
      if (node.disabled) continue
      visible.push(node)
      if (node.children && open.has(node.value)) visit(node.children)
    }
  }
  if (!disabled) visit(items)
  const current =
    visible.find((n) => n.value === focus) ?? visible.find((n) => n.value === selected) ?? visible[0]

  function toggle(node: TreeNode) {
    if (!node.children?.length) return
    const next = new Set(open)
    if (next.has(node.value)) next.delete(node.value)
    else next.add(node.value)
    const keys = Array.from(next)
    if (expanded === undefined) setBranches(keys)
    onExpandedChange?.(keys)
  }

  function choose(node: TreeNode) {
    if (!checked && selected === node.value) return
    if (value === undefined) setLocal(node.value)
    onChange?.(node.value)
  }

  function navigate(e: KeyboardEvent, node: TreeNode, parent?: TreeNode) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent.isComposing) return
    const i = visible.indexOf(node)
    if (i < 0) return
    let next: TreeNode | undefined
    switch (e.key) {
      case 'ArrowUp':
        next = visible[i - 1]
        break
      case 'ArrowDown':
        next = visible[i + 1]
        break
      case 'Home':
        next = visible[0]
        break
      case 'End':
        next = visible.at(-1)
        break
      case 'ArrowRight':
        if (open.has(node.value)) next = node.children?.find((n) => !n.disabled)
        else toggle(node)
        break
      case 'ArrowLeft':
        if (open.has(node.value) && node.children?.length) toggle(node)
        else next = parent
        break
      case 'Enter':
        if (!renderLabel) toggle(node)
        choose(node)
        break
      case ' ':
        choose(node)
        break
      default: {
        const target = matchTreeLabel(search.current, e.key, i, visible.length, index => visible[index])
        if (target < 0) return
        next = visible[target]
      }
    }
    e.preventDefault()
    e.stopPropagation()
    if (next) {
      const row = rows.current.get(next.value)
      row?.focus({ preventScroll: true })
      row?.firstElementChild?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
      })
    }
  }

  function render(nodes: readonly TreeNode[], parent?: TreeNode): ReactNode {
    return nodes.map((node) => {
      const blocked = disabled || node.disabled
      const branch = !!node.children?.length
      const expanded = branch && !node.disabled && open.has(node.value)
      const Icon = branch ? (expanded ? FolderOpen : Folder) : FileText
      return (
        <div
          role="treeitem"
          key={node.value}
          aria-label={node.label}
          aria-expanded={branch ? expanded : undefined}
          aria-selected={checked ? undefined : selected === node.value}
          aria-checked={checked?.(node)}
          aria-disabled={blocked || undefined}
          tabIndex={blocked ? undefined : current === node ? 0 : -1}
          ref={(el) => {
            if (el) rows.current.set(node.value, el)
            else rows.current.delete(node.value)
          }}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocus(node.value)
          }}
          onKeyDown={(e) => {
            if (e.currentTarget === e.target) navigate(e, node, parent)
          }}
        >
          <div
            className="yuani-tree-row"
            onMouseDown={(e) => {
              if (blocked) e.preventDefault()
            }}
            onClick={(e) => {
              if (blocked) return
              rows.current.get(node.value)?.focus({ preventScroll: true })
              const arrow = (e.target as Element).closest('.yuani-tree-arrow')
              if (!renderLabel || arrow) toggle(node)
              if (!arrow) choose(node)
            }}
          >
            {branch && (
              <span className="yuani-tree-arrow" aria-hidden>
                <ChevronRight size={15} />
              </span>
            )}
            {renderLabel ? (
              renderLabel(node, expanded)
            ) : (
              <>
                {node.icon === undefined ? <Icon size={16} aria-hidden /> : node.icon}
                <span>{node.label}</span>
              </>
            )}
          </div>
          {branch && (
            <div role="group" inert={!expanded} aria-hidden={!expanded}>
              <div role="none">{render(node.children!, node)}</div>
            </div>
          )}
        </div>
      )
    })
  }
  return (
    <div
      {...props}
      role="tree"
      aria-multiselectable={checked ? true : undefined}
      aria-disabled={disabled || undefined}
      className={['yuani-tree', className].filter(Boolean).join(' ')}
    >
      {render(items)}
    </div>
  )
}
