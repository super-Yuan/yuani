import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { ChevronDown, ListTree, Search, X } from 'lucide-react'
import { Tree, type TreeNode } from './Tree.tsx'
import { anchorPopover } from './popover.ts'

export type TreeSelectProps = Pick<
  ComponentPropsWithRef<'button'>,
  | 'ref'
  | 'id'
  | 'name'
  | 'form'
  | 'disabled'
  | 'style'
  | 'className'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  items: readonly TreeNode[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  searchable?: boolean
  clearable?: boolean
  showPath?: boolean
  leafOnly?: boolean
  placeholder?: string
  defaultExpanded?: readonly string[]
}

function pathTo(items: readonly TreeNode[], key: string): TreeNode[] {
  if (!key) return []
  for (const node of items) {
    if (node.value === key) return [node]
    if (!node.children?.length) continue
    const trail = pathTo(node.children, key)
    if (trail.length) return [node, ...trail]
  }
  return []
}

// A matching folder retains its subtree. A matching leaf keeps enough ancestors for context.
function searchTree(items: readonly TreeNode[], query: string) {
  const expanded: string[] = []
  function visit(nodes: readonly TreeNode[]): TreeNode[] {
    const result: TreeNode[] = []
    for (const node of nodes) {
      const matched = node.label.toLowerCase().includes(query)
      const children = matched ? node.children : node.children && visit(node.children)
      if (!matched && !children?.length) continue
      if (children?.length && !node.disabled) expanded.push(node.value)
      result.push({ ...node, children })
    }
    return result
  }
  return { nodes: visit(items), expanded }
}

export function TreeSelect({
  items,
  value,
  defaultValue = '',
  onChange,
  searchable = true,
  clearable = true,
  showPath = false,
  leafOnly = false,
  defaultExpanded = [],
  placeholder = '请选择',
  ref,
  form,
  name,
  disabled,
  id,
  className,
  style,
  'aria-invalid': invalid,
  'aria-describedby': description,
  ...props
}: TreeSelectProps) {
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [local, update] = useState(defaultValue)
  const [visible, show] = useState(false)
  const [query, setQuery] = useState('')
  const [expanded, expand] = useState<readonly string[]>(defaultExpanded)
  const [matches, setMatches] = useState<readonly string[]>()
  const current = value ?? local
  const path = pathTo(items, current)
  const picked = path.at(-1)
  const text = showPath ? path.map((n) => n.label).join(' / ') : picked?.label
  const stale =
    !!current && (!picked || path.some((n) => n.disabled) || (leafOnly && !!picked.children?.length))
  const blocked = disabled || !items.length
  const open = visible && !blocked
  const term = searchable ? query.trim().toLowerCase() : ''
  const filtered = term ? searchTree(items, term) : undefined
  const nodes = filtered?.nodes ?? items
  const branches = filtered ? (matches ?? filtered.expanded) : expanded

  useImperativeHandle(ref, () => trigger.current!, [])
  useLayoutEffect(() => {
    const parent = trigger.current!.form
    function reset() {
      update(defaultValue)
      show(false)
      expand(defaultExpanded)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [form, defaultValue, defaultExpanded])

  function visibleRows() {
    const rows = popup.current!.querySelectorAll<HTMLElement>('[role="treeitem"]:not([aria-disabled])')
    return Array.from(rows).filter((r) => !r.closest('[inert]'))
  }

  useLayoutEffect(() => {
    const panel = popup.current!
    if (!open) {
      if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover()
      show(false)
      return
    }
    const button = trigger.current!
    panel.style.removeProperty('max-height')
    const stop = anchorPopover(button, panel, () => show(false), {
      width: Math.max(button.offsetWidth, 264),
      maxHeight: 320,
    })
    const first = panel.querySelector<HTMLElement>('[role=treeitem][tabindex="0"]')
    ;(search.current ?? first ?? panel).focus({ preventScroll: true })
    first?.firstElementChild?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return stop
  }, [open, searchable])

  useLayoutEffect(() => {
    if (open && term && search.current === document.activeElement) {
      const list = popup.current!.querySelector<HTMLElement>('.yuani-tree-select-list')
      if (list) list.scrollTop = 0
    }
  }, [term, open])

  function reveal() {
    setMatches(undefined)
    setQuery('')
    expand([...new Set([...expanded, ...path.slice(0, -1).map((n) => n.value)])])
    show(true)
  }
  function close() {
    show(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(key: string) {
    if (key && leafOnly && pathTo(items, key).at(-1)?.children?.length) return
    close()
    if (key === current) return
    if (value === undefined) update(key)
    onChange?.(key)
  }
  function searchKeys(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229 || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const rows = visibleRows()
      const target = e.key === 'ArrowUp' ? rows.at(-1) : rows[0]
      target?.focus({ preventScroll: true })
      target?.firstElementChild?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    } else if (e.key === 'Enter') {
      const rows = visibleRows().filter((node) => !leafOnly || !node.hasAttribute('aria-expanded'))
      const target = term
        ? (rows.find((node) => node.getAttribute('aria-label')?.toLowerCase().includes(term)) ?? rows[0])
        : (rows.find((node) => node.getAttribute('aria-selected') === 'true') ?? rows[0])
      target?.querySelector<HTMLElement>('.yuani-tree-row')?.click()
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div className={['yuani-select', 'yuani-tree-select', className].filter(Boolean).join(' ')} style={style}>
      <button
        {...props}
        ref={trigger}
        type="button"
        id={id}
        form={form}
        className="yuani-select-trigger"
        disabled={blocked}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={uid}
        aria-invalid={invalid ?? stale}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : reveal())}
        onKeyDown={(e) => {
          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault()
            e.stopPropagation()
            reveal()
          }
        }}
      >
        <ListTree size={16} aria-hidden />
        <span
          key={current}
          id={uid + '-value'}
          className="yuani-select-value"
          data-empty={!text || undefined}
        >
          {text || placeholder}
        </span>
        <ChevronDown size={16} className="yuani-select-arrow" aria-hidden />
      </button>
      {name && <input type="hidden" name={name} form={form} value={current} disabled={blocked || stale} />}
      <div
        ref={popup}
        id={uid}
        role="dialog"
        tabIndex={-1}
        aria-label="选择节点"
        popover="manual"
        className="yuani-select-popup yuani-tree-select-panel"
        data-open={open || undefined}
        inert={!open}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
            e.stopPropagation()
            e.preventDefault()
            close()
          }
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {searchable && (
          <div className="yuani-tree-select-search">
            <Search size={16} aria-hidden />
            <input
              ref={search}
              type="text"
              className="yuani-input"
              aria-label="搜索节点"
              placeholder="搜索节点"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.currentTarget.value)
                setMatches(undefined)
              }}
              onKeyDown={searchKeys}
            />
          </div>
        )}
        <div
          className="yuani-tree-select-list"
          onClick={(e) => {
            // Tree only emits changes. Re-selecting the current row should still close this chooser.
            const el = e.target as Element
            const row = el.closest('.yuani-tree-row')
            if (
              !el.closest('.yuani-tree-arrow') &&
              row?.parentElement?.matches('[aria-selected=true]:not([aria-disabled])')
            )
              close()
          }}
          onKeyDownCapture={(e) => {
            if (['Enter', ' '].includes(e.key) && (e.target as Element).matches('[aria-selected=true]')) {
              e.preventDefault()
              e.stopPropagation()
              close()
            }
          }}
        >
          {nodes.length ? (
            <Tree
              key={term}
              aria-label="可选节点"
              items={nodes}
              value={stale ? '' : current}
              onChange={commit}
              expanded={branches}
              onExpandedChange={filtered ? setMatches : expand}
            />
          ) : (
            <div className="yuani-suggest-status" role="status">
              没有匹配的节点
            </div>
          )}
        </div>
        {(clearable || leafOnly) && (
          <div className="yuani-tree-select-footer">
            <span>{leafOnly ? '仅可选择末级节点' : ''}</span>
            {clearable && (
              <button type="button" disabled={!current} onClick={() => commit('')}>
                <X size={14} aria-hidden />
                清空选择
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
