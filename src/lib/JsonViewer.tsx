import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ChevronsDownUp, ChevronsUpDown, ChevronRight, Copy, Link2, Search } from 'lucide-react'
import { inspectJson, jsonText, type JsonEntry } from './viewerModel.ts'

export type JsonViewerProps = {
  value: unknown
  defaultExpandedDepth?: number
  searchable?: boolean
  copyable?: boolean
  maxHeight?: number
  onSelect?: (path: string, value: unknown) => void
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

function highlight(text: string, query: string) {
  if (!query) return text
  const at = text.toLowerCase().indexOf(query)
  return at === -1 ? (
    text
  ) : (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

export function JsonViewer({
  value,
  defaultExpandedDepth = 2,
  searchable = true,
  copyable = true,
  maxHeight = 360,
  onSelect,
  className,
  style,
  'aria-label': label = 'JSON 查看器',
}: JsonViewerProps) {
  const { items, error } = useMemo(() => inspectJson(value), [value])
  const [query, search] = useState('')
  const [open, update] = useState<Map<string, boolean>>(() => new Map())
  const [selected, select] = useState('')
  const [notice, report] = useState('')
  const tree = useRef<HTMLDivElement>(null)
  const needle = searchable ? query.trim().toLowerCase() : ''
  const byPath = new Map(items.map((item) => [item.path, item]))
  const matches = new Set<string>()
  let hits = 0
  if (needle) {
    for (const item of items) {
      if (
        !item.key.toLowerCase().includes(needle) &&
        (item.count || !item.text.toLowerCase().includes(needle))
      )
        continue
      hits++
      let current: JsonEntry | undefined = item
      while (current && !matches.has(current.path)) {
        matches.add(current.path)
        current = current.parent == null ? undefined : byPath.get(current.parent)
      }
    }
  }
  const expanded = (item: JsonEntry) =>
    !!item.count && (!!needle || (open.get(item.path) ?? item.depth < defaultExpandedDepth))
  const visible: JsonEntry[] = []
  let hiddenBelow = Infinity
  for (const item of items) {
    if (needle ? !matches.has(item.path) : item.depth > hiddenBelow) continue
    visible.push(item)
    hiddenBelow = expanded(item) ? Infinity : item.depth
  }
  const active = visible.find((item) => item.path === selected) ?? visible[0]

  function choose(item: JsonEntry) {
    select(item.path)
    report('')
    onSelect?.(item.path, item.value)
  }
  function toggle(item: JsonEntry) {
    choose(item)
    if (item.count && !needle) update(new Map(open).set(item.path, !expanded(item)))
  }
  function expandAll(next: boolean) {
    search('')
    update(new Map(items.filter((item) => item.count).map((item) => [item.path, next])))
    if (!next) choose(items[0])
  }
  function move(e: KeyboardEvent, index: number, item: JsonEntry) {
    let next = index
    switch (e.key) {
      case 'ArrowUp':
        next--
        break
      case 'ArrowDown':
        next++
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = visible.length - 1
        break
      case 'ArrowRight':
        if (item.count && !expanded(item)) toggle(item)
        else if (visible[index + 1]?.parent === item.path) next++
        break
      case 'ArrowLeft':
        if (expanded(item) && !needle) toggle(item)
        else next = visible.findIndex((entry) => entry.path === item.parent)
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    if (next === index || !visible[next]) return
    choose(visible[next])
    const target = tree.current?.children[next] as HTMLElement | undefined
    target?.focus()
  }
  async function copy(path: boolean) {
    try {
      await navigator.clipboard.writeText(path ? active.path : jsonText(items, active))
      report(path ? '已复制路径' : '已复制值')
    } catch {
      report('无法访问剪贴板')
    }
  }

  return (
    <div
      className={['yuani-viewer', 'yuani-json-viewer', className].filter(Boolean).join(' ')}
      style={style}
      role="region"
      aria-label={label}
    >
      {error ? (
        <div className="yvk-empty" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="yvk-tools">
            {searchable ? (
              <label className="yvk-search">
                <Search size={15} aria-hidden />
                <input
                  type="search"
                  aria-label="搜索键或值"
                  value={query}
                  placeholder="搜索键或值"
                  onChange={(e) => {
                    search(e.currentTarget.value)
                    report('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.preventDefault()
                  }}
                />
              </label>
            ) : (
              <strong>JSON</strong>
            )}
            <span role="status" className="yvk-meta">
              {needle ? hits + ' 个匹配' : items.length + ' 个节点'}
            </span>
            <button
              type="button"
              aria-label="全部展开"
              title="全部展开"
              onClick={() => expandAll(true)}
            >
              <ChevronsUpDown size={16} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="全部折叠"
              title="全部折叠"
              onClick={() => expandAll(false)}
            >
              <ChevronsDownUp size={16} aria-hidden />
            </button>
          </div>
          {active ? (
            <div
              role="tree"
              aria-label="JSON 数据"
              ref={tree}
              className="yvk-json-tree"
              style={{ maxHeight: Math.max(90, maxHeight) }}
            >
              {visible.map((item, index) => (
                <button
                  key={item.path}
                  type="button"
                  role="treeitem"
                  aria-level={item.depth + 1}
                  aria-posinset={item.position}
                  aria-setsize={item.parent == null ? 1 : byPath.get(item.parent)?.count}
                  aria-expanded={item.count ? expanded(item) : undefined}
                  aria-selected={item.path === active.path}
                  tabIndex={item.path === active.path ? 0 : -1}
                  onKeyDown={(e) => move(e, index, item)}
                  onClick={() => toggle(item)}
                  style={{ paddingInlineStart: 10 + item.depth * 18 }}
                >
                  <span className="yvk-indent">
                    {!!item.count && <ChevronRight size={14} aria-hidden />}
                  </span>
                  <span className="yvk-key">{highlight(item.key || '""', needle)}</span>
                  <span aria-hidden>:</span>
                  <span className="yvk-value" data-kind={item.kind}>
                    {highlight(item.text, needle)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="yvk-empty">没有匹配的键或值</div>
          )}
          {active && (
            <div className="yvk-tools yvk-foot">
              <code title={active.path || '根节点'}>{active.path || '根节点'}</code>
              <span role="status">{notice}</span>
              {copyable && (
                <>
                  <button
                    type="button"
                    disabled={!active.path}
                    aria-label="复制路径"
                    title="复制 JSON Pointer"
                    onClick={() => copy(true)}
                  >
                    <Link2 size={15} aria-hidden />
                  </button>
                  <button type="button" aria-label="复制值" onClick={() => copy(false)}>
                    <Copy size={14} aria-hidden />
                    复制值
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
