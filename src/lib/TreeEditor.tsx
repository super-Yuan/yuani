import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import {
  ChevronRight,
  Copy,
  FileText,
  Folder,
  FolderOpen,
  LoaderCircle,
  Pencil,
  RotateCw,
} from 'lucide-react'
import type { TreeNode, TreeProps } from './Tree.tsx'
import { editBranch, filterTree, matchTreeLabel, projectTree, type TreeRow } from './treeProjection.ts'
import { useYuaniLocale } from './localeContext.ts'

const rowHeight = 40
export function TreeEditor({
  items,
  value,
  defaultValue,
  onChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  loadChildren,
  onLoadError,
  searchable,
  searchPlaceholder,
  onSearch,
  filterNode,
  renderLabel,
  leafOnly,
  virtual,
  height = 280,
  editable,
  copyable,
  onItemsChange,
  disabled,
  className,
  style,
  ...props
}: TreeProps) {
  const host = useRef<HTMLDivElement>(null)
  const finder = useRef<HTMLInputElement>(null)
  const { t } = useYuaniLocale()
  const [query, searchFor] = useState('')
  const [collapsed, collapse] = useState(new Set<string>())
  const term = searchable ? query.trim() : ''
  const search = useRef({ text: '', at: 0 })
  const field = useRef<HTMLInputElement>(null)
  const requests = useRef(new Map<string, AbortController>())
  const [loaded, setLoaded] = useState(new Map<string, readonly TreeNode[]>())
  const [failed, setFailed] = useState(new Set<string>())
  const [local, setLocal] = useState(defaultValue)
  const [branches, setBranches] = useState<readonly string[]>(defaultExpanded)
  const [focus, setFocus] = useState<string>()
  const [editing, setEditing] = useState<string>()
  const [draft, setDraft] = useState('')
  const [scroll, setScroll] = useState(0)
  const [changes, setChanges] = useState<{
    source: readonly TreeNode[]
    next: TreeNode[]
  }>()
  const source = changes?.source === items ? changes.next : items
  const filtered = useMemo(() => term ? filterTree(source, loaded, term, filterNode) : undefined,
    [term, source, loaded, filterNode])
  const open = useMemo(() => {
    const keys = new Set(expanded ?? branches)
    filtered?.expanded.forEach((key) => collapsed.has(key) ? keys.delete(key) : keys.add(key))
    return keys
  }, [expanded, branches, filtered, collapsed])
  const rows = useMemo(() => projectTree(filtered?.items ?? source, open, loaded), [source, open, loaded, filtered])
  const selected = value ?? local
  const viewport = Math.max(rowHeight, Number(height) || 280)
  const top = virtual ? Math.max(0, Math.min(scroll, rows.length * rowHeight - viewport)) : 0
  const start = virtual ? Math.max(0, Math.floor(top / rowHeight) - 4) : 0
  const end = virtual ? Math.min(rows.length, Math.ceil((top + viewport) / rowHeight) + 4) : rows.length
  const visible = rows.slice(start, end)
  const tab = (
    visible.find((r) => r.node.value === focus && !r.node.disabled) ??
    visible.find((r) => r.node.value === selected && !r.node.disabled) ??
    visible.find((r) => !r.node.disabled)
  )?.node.value
  const focusTarget = useRef<string | undefined>(undefined)

  useLayoutEffect(() => {
    const pending = requests.current
    return () => {
      for (const controller of pending.values()) controller.abort()
      pending.clear()
    }
  }, [loadChildren === undefined, disabled])
  useLayoutEffect(() => {
    if (!loadChildren || disabled) return
    const wanted = new Set<string>()
    for (const { node } of rows) {
      const key = node.value
      if (!node.lazy || node.children || node.disabled || !open.has(key) || failed.has(key)) continue
      wanted.add(key)
      if (requests.current.has(key)) continue
      const controller = new AbortController()
      requests.current.set(key, controller)
      Promise.resolve()
        .then(() => loadChildren(node, controller.signal))
        .then((children) => {
          if (!controller.signal.aborted) setLoaded((previous) => new Map(previous).set(key, children))
        })
        .catch((error) => {
          if (!controller.signal.aborted) {
            setFailed((previous) => new Set(previous).add(key))
            onLoadError?.(error, node)
          }
        })
        .finally(() => {
          if (requests.current.get(key) === controller) requests.current.delete(key)
        })
    }
    for (const [key, controller] of requests.current)
      if (!wanted.has(key)) {
        controller.abort()
        requests.current.delete(key)
      }
  }, [rows, loadChildren, open, failed, disabled, onLoadError])
  useLayoutEffect(() => {
    if (editing !== undefined) {
      field.current?.focus()
      field.current?.select()
    }
  }, [editing])
  useLayoutEffect(() => {
    if (focusTarget.current === undefined) return
    const active = host.current?.querySelector<HTMLElement>('[role=treeitem][tabindex="0"]')
    if (!active || active.dataset.value !== focusTarget.current) return
    focusTarget.current = undefined
    active.focus({ preventScroll: true })
    if (!virtual) active.scrollIntoView({ block: 'nearest' })
  }, [focus, start, editing, tab, virtual])
  function updateSearch(text: string) {
    searchFor(text)
    onSearch?.(text)
    collapse(new Set())
    if (host.current) host.current.scrollTop = 0
    setScroll(0)
    setFocus(undefined)
  }
  function reveal(index: number) {
    const key = rows[index]?.node.value
    if (key === undefined || rows[index].node.disabled) return
    if (virtual && host.current) {
      const offset = Math.min(index * rowHeight, Math.max(top, (index + 1) * rowHeight - viewport))
      host.current.scrollTop = offset
      setScroll(offset)
    }
    focusTarget.current = key
    if (focus === key && visible.some((r) => r.node.value === key)) {
      host.current?.querySelector<HTMLElement>('[role=treeitem][tabindex="0"]')?.focus({ preventScroll: true })
      focusTarget.current = undefined
    }
    setFocus(key)
  }
  function retry(key: string) {
    const next = new Set(failed)
    next.delete(key)
    setFailed(next)
  }
  function toggle(node: TreeNode) {
    if (!(node.children?.length || (!node.children && node.lazy && loadChildren))) return
    if (filtered?.expanded.has(node.value)) {
      const next = new Set(collapsed)
      if (next.has(node.value)) next.delete(node.value)
      else next.add(node.value)
      collapse(next)
      return
    }
    const next = new Set(expanded ?? branches)
    if (next.has(node.value)) next.delete(node.value)
    else {
      next.add(node.value)
      if (failed.has(node.value)) retry(node.value)
    }
    if (expanded === undefined) setBranches([...next])
    onExpandedChange?.([...next])
  }
  function select(node: TreeNode) {
    if (leafOnly && (node.children?.length || (node.lazy && !node.children && loadChildren))) return
    if (selected === node.value) return
    if (value === undefined) setLocal(node.value)
    onChange?.(node.value)
  }
  function change(node: TreeNode, label?: string) {
    const next = editBranch(source, node.value, loaded, label)
    if (!onItemsChange) setChanges({ source: items, next })
    onItemsChange?.(next)
  }
  function rename(node: TreeNode) {
    setFocus(node.value)
    setDraft(node.label)
    setEditing(node.value)
  }
  function navigate(e: KeyboardEvent<HTMLDivElement>, row: TreeRow, i: number) {
    if (
      e.currentTarget !== e.target ||
      e.defaultPrevented ||
      e.nativeEvent.isComposing ||
      e.altKey ||
      disabled ||
      row.node.disabled
    )
      return
    const { node, parent } = row
    if (e.ctrlKey || e.metaKey) {
      if (copyable && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        change(node)
      }
      return
    }
    const down = e.key === 'ArrowDown' || e.key === 'Home'
    switch (e.key) {
      case 'Home':
      case 'End':
      case 'ArrowDown':
      case 'ArrowUp': {
        let index = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : i + (down ? 1 : -1)
        while (rows[index]?.node.disabled) index += down ? 1 : -1
        reveal(index)
        break
      }
      case 'ArrowRight':
        if (failed.has(node.value) && open.has(node.value)) retry(node.value)
        else if (!open.has(node.value)) toggle(node)
        else reveal(rows.findIndex((r) => r.parent === node.value && !r.node.disabled))
        break
      case 'ArrowLeft':
        if (open.has(node.value)) toggle(node)
        else if (parent !== undefined) reveal(rows.findIndex((r) => r.node.value === parent))
        break
      case 'F2':
        if (!editable) return
        rename(node)
        break
      case 'Enter':
        if (failed.has(node.value) && open.has(node.value)) {
          retry(node.value)
          break
        }
        toggle(node)
        select(node)
        break
      case 'Escape':
        if (!searchable) return
        updateSearch('')
        finder.current?.focus()
        break
      case ' ':
        select(node)
        break
      default: {
        const target = matchTreeLabel(search.current, e.key, i, rows.length, index => rows[index].node)
        if (target < 0) return
        reveal(target)
      }
    }
    e.preventDefault()
    e.stopPropagation()
  }
  const tree = (
    <div
      {...props}
      role="tree"
      ref={host}
      aria-disabled={disabled || undefined}
      className={['yuani-tree', 'yuani-tree-editor', className].filter(Boolean).join(' ')}
      data-virtual={virtual || undefined}
      style={virtual ? { ...style, height: viewport, overflowY: 'auto' } : style}
      onScroll={(e) => {
        if (virtual) setScroll(e.currentTarget.scrollTop)
      }}
    >
      <div
        role="none"
        style={
          virtual
            ? {
                paddingTop: start * rowHeight,
                paddingBottom: (rows.length - end) * rowHeight,
              }
            : undefined
        }
      >
        {visible.map((row, i) => {
          const { node } = row
          const key = node.value
          const blocked = disabled || node.disabled
          const lazy = !!(node.lazy && loadChildren && !node.children)
          const branch = !!node.children?.length || lazy
          const active = branch && open.has(key) && !node.disabled
          const loading = active && lazy && !failed.has(key)
          const Icon = branch ? (active ? FolderOpen : Folder) : FileText
          return (
            <div
              key={key}
              role="treeitem"
              aria-label={node.label}
              data-value={key}
              aria-level={row.level}
              aria-posinset={row.position}
              aria-setsize={row.size}
              aria-expanded={branch ? active : undefined}
              aria-selected={leafOnly && branch ? undefined : selected === key}
              aria-disabled={blocked || undefined}
              aria-busy={loading || undefined}
              tabIndex={blocked ? undefined : tab === key ? 0 : -1}
              onFocus={(e) => {
                if (e.target === e.currentTarget) setFocus(key)
              }}
              onKeyDown={(e) => navigate(e, row, start + i)}
            >
              <div
                className="yuani-tree-row"
                style={{
                  paddingInlineStart: 'min(' + ((row.level - 1) * 18 + (branch ? 0 : 32)) + 'px, 32%)',
                  height: virtual ? rowHeight : undefined,
                }}
                onClick={(e) => {
                  if (blocked || (e.target as Element).closest('button,input')) return
                  e.currentTarget.parentElement?.focus({ preventScroll: true })
                  const arrow = (e.target as Element).closest('.yuani-tree-arrow')
                  if (arrow || !editable || leafOnly) toggle(node)
                  if (!arrow) select(node)
                }}
              >
                {branch && (
                  <span className="yuani-tree-arrow" aria-hidden>
                    {loading ? (
                      <LoaderCircle size={15} className="yuani-tree-loading" />
                    ) : (
                      <ChevronRight size={15} />
                    )}
                  </span>
                )}
                {node.icon ?? <Icon size={16} aria-hidden />}
                {editing === key && !blocked ? (
                  <input
                    aria-label={t('节点名称')}
                    ref={field}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => setEditing(undefined)}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing || !['Enter', 'Escape'].includes(e.key)) return
                      e.preventDefault()
                      e.stopPropagation()
                      if (e.key === 'Enter' && !draft.trim()) return
                      if (e.key === 'Enter' && draft.trim() !== node.label) change(node, draft)
                      setEditing(undefined)
                      reveal(start + i)
                    }}
                  />
                ) : (
                  <span
                    className="yuani-tree-title"
                    title={node.label}
                    onDoubleClick={() => {
                      if (editable && !blocked) rename(node)
                    }}
                  >
                    {renderLabel ? renderLabel(node, active) : node.label}
                  </span>
                )}
                {active && failed.has(key) && (
                  <button
                    type="button"
                    aria-label={t('加载失败，重试')}
                    disabled={blocked}
                    onClick={() => { retry(key); reveal(start + i) }}
                  >
                    <RotateCw size={14} />
                    {t('重试')}
                  </button>
                )}
                {editable && !blocked && editing !== key && (
                  <button
                    type="button"
                    aria-label={t('编辑 {name}', { name: node.label })}
                    tabIndex={-1}
                    onClick={() => rename(node)}
                  >
                    <Pencil size={14} />
                  </button>
                )}
                {copyable && !blocked && editing !== key && (
                  <button
                    type="button"
                    aria-label={t('复制 {name}', { name: node.label })}
                    tabIndex={-1}
                    onClick={() => change(node)}
                  >
                    <Copy size={14} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
  if (!searchable) return tree
  return (
    <div className="yuani-tree-search">
      <input type="search" className="yuani-input" ref={finder}
        placeholder={searchPlaceholder ?? t('搜索节点')} aria-label={searchPlaceholder ?? t('搜索节点')}
        value={query} disabled={disabled} aria-controls={props.id}
        onChange={(e) => updateSearch(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return
          if (e.key === 'Escape' && query) updateSearch('')
          else if (e.key === 'ArrowDown' || e.key === 'Enter') reveal(rows.findIndex((r) => !r.node.disabled))
          else return
          e.preventDefault()
          e.stopPropagation()
        }} />
      {tree}
      {!rows.length && <span role="status">{t('没有匹配的选项')}</span>}
    </div>
  )
}
