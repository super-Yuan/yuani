import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  BookOpenText,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FileSearch,
  ListFilter,
  LocateFixed,
  Quote,
  Search,
  X,
} from 'lucide-react'

type Base = { className?: string; style?: CSSProperties; disabled?: boolean; 'aria-label'?: string }
export type KnowledgeItem = { id: string; title: string; content: string; category?: string }
export type KnowledgeSearchProps = Base & {
  items: readonly KnowledgeItem[]
  activeId?: string
  onSelect?: (id: string) => void
  defaultQuery?: string
  pageSize?: number
  onQueryChange?: (query: string) => void
  filter?: string
  onFilter?: (query: string, ids: string[]) => void
}
export type CitationProps = Base & {
  title: string
  content: string
  quote: string
  onOpen?: () => void
  onLocate?: (offset: number, index: number) => void
}

// Larger weights keep title matches ahead of category and article-body matches.
function retrieve(items: readonly KnowledgeItem[], terms: string[], ranked: boolean) {
  if (!terms.length) return items
  const hits: { item: KnowledgeItem; score: number }[] = []
  for (const item of items) {
    const title = item.title.toLowerCase()
    const category = item.category?.toLowerCase()
    const body = item.content.toLowerCase()
    let score = 0
    for (const word of terms) {
      if (title.includes(word)) score += 5
      else if (category?.includes(word)) score += 3
      else if (body.includes(word)) score++
      else {
        score = -1
        break
      }
    }
    if (score >= 0) hits.push({ item, score })
  }
  if (ranked) hits.sort((a, b) => b.score - a.score)
  return hits.map(({ item }) => item)
}

// Use literal terms rather than accepting a regular expression from the input.
function snippet(text: string, terms: string[], limit: number) {
  const lower = text.toLowerCase()
  const first = terms.reduce((at, word) => {
    const found = lower.indexOf(word)
    return found < 0 ? at : Math.min(found, at)
  }, Infinity)
  let start = Number.isFinite(first) ? Math.max(0, first - Math.floor(limit / 4)) : 0
  if (start && /[\uDC00-\uDFFF]/.test(text.charAt(start))) start--
  let end = Math.min(text.length, start + limit)
  if (end < text.length && /[\uDC00-\uDFFF]/.test(text.charAt(end))) end--
  const clip = (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
  if (!terms.length) return clip
  const pattern = terms.map((word) => word.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&')).join('|')
  return clip
    .split(new RegExp('(' + pattern + ')', 'iu'))
    .map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s))
}

export function KnowledgeSearch({
  items,
  activeId,
  onSelect,
  defaultQuery = '',
  pageSize = 4,
  onQueryChange,
  filter,
  onFilter,
  disabled,
  className,
  style,
  'aria-label': label = '知识检索',
}: KnowledgeSearchProps) {
  const popup = useId()
  const hint = useId()
  const search = useRef<HTMLInputElement>(null)
  const [draft, edit] = useState(filter || defaultQuery)
  const [ranked, sort] = useState(true)
  const [chosen, choose] = useState('')
  const [cursor, point] = useState<number>()
  const [applied, setApplied] = useState('')
  const currentFilter = filter ?? applied
  const external = useRef({ filter, activeId })
  useLayoutEffect(() => {
    if (filter !== undefined && filter !== external.current.filter) {
      edit(filter)
      point(undefined)
    }
    if (activeId !== external.current.activeId) point(undefined)
    external.current = { filter, activeId }
  }, [filter, activeId])
  const query = draft.trim()
  const terms = useMemo(
    () =>
      [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))].sort(
        (a, b) => b.length - a.length,
      ),
    [query],
  )
  const found = useMemo(() => retrieve(items, terms, ranked), [items, terms, ranked])
  const selected = activeId ?? chosen
  const active = selected ? found.findIndex((item) => item.id === selected) : -1
  const size = Number.isFinite(pageSize) ? Math.min(12, Math.max(1, Math.floor(pageSize))) : 4
  const position = Math.min(Math.max(0, cursor ?? active), found.length - 1)
  const page = Math.floor(Math.max(0, position) / size)
  const count = Math.ceil(found.length / size)
  const start = page * size
  const idFor = (i: number) => popup + '-' + i
  function update(value: string) {
    edit(value)
    point(0)
    onQueryChange?.(value)
  }
  function move(next: number) {
    if (disabled || !found.length) return
    point(Math.max(0, Math.min(next, found.length - 1)))
    search.current?.focus({ preventScroll: true })
  }
  function activate(index: number) {
    const item = found[index]
    if (!item || disabled) return
    choose(item.id)
    point(undefined)
    onSelect?.(item.id)
  }
  return (
    <section
      className={['yuani-evidence', 'yuani-knowledge-search', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
    >
      <div className="ye-head">
        <span className="ye-glyph">
          <FileSearch size={18} aria-hidden />
        </span>
        <div className="ye-summary">
          <strong>{label}</strong>
          <small role="status">
            {found.length} / {items.length} 条资料
          </small>
        </div>
        <button
          type="button"
          className="ye-sort"
          aria-pressed={ranked}
          disabled={disabled}
          aria-label="按相关性排序"
          onClick={() => {
            sort(!ranked)
            point(undefined)
          }}
        >
          <ArrowDownWideNarrow size={16} aria-hidden />
          {ranked ? '相关优先' : '原始顺序'}
        </button>
      </div>
      <div className="ye-search">
        <Search size={17} aria-hidden />
        <input
          ref={search}
          role="combobox"
          autoComplete="off"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={true}
          aria-controls={popup}
          aria-describedby={hint}
          aria-activedescendant={position >= 0 ? idFor(position) : undefined}
          value={draft}
          maxLength={160}
          placeholder="搜索标题、正文或分类"
          disabled={disabled}
          onChange={(e) => update(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (disabled || e.nativeEvent.isComposing) return
            if (e.key === 'Escape' && draft) {
              e.preventDefault()
              e.stopPropagation()
              update('')
            } else if (e.key === 'Enter') {
              e.preventDefault()
              activate(position)
            } else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.key) && found.length) {
              e.preventDefault()
              move(position + (e.key.endsWith('Down') ? 1 : -1) * (e.key.startsWith('Page') ? size : 1))
            }
          }}
        />
        {draft && (
          <button
            type="button"
            aria-label="清空检索词"
            disabled={disabled}
            onClick={() => {
              update('')
              search.current?.focus()
            }}
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </div>
      <div role="listbox" id={popup} aria-label="检索结果" className="ye-list">
        {found.slice(start, start + size).map((item, i) => {
          const n = start + i
          return (
            <button
              key={item.id}
              id={idFor(n)}
              role="option"
              type="button"
              tabIndex={-1}
              aria-posinset={n + 1}
              aria-setsize={found.length}
              aria-selected={selected === item.id}
              data-pointed={n === position ? 'yes' : undefined}
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => activate(n)}
            >
              <span className="ye-rank">
                {selected === item.id ? (
                  <Check size={15} aria-hidden />
                ) : (
                  String(n + 1).padStart(2, '0')
                )}
              </span>
              <span className="ye-info">
                <span className="ye-title">
                  <strong>{snippet(item.title || '未命名资料', terms, 64)}</strong>
                  {item.category && <small>{snippet(item.category, terms, 30)}</small>}
                </span>
                {item.content && <span className="ye-excerpt">{snippet(item.content, terms, 90)}</span>}
              </span>
            </button>
          )
        })}
      </div>
      {!found.length && (
        <div className="ye-none" role="status">
          <BookOpenText size={22} aria-hidden />
          {items.length ? '没有匹配的资料，请换个关键词。' : '暂无可检索的资料'}
        </div>
      )}
      <div className="ye-bar">
        <small id={hint}>↑ ↓ 切换 · 回车选中 · Esc 清空</small>
        {count > 1 && (
          <div className="ye-step">
            <button
              type="button"
              aria-label="上一页"
              disabled={disabled || page === 0}
              onClick={() => move(start - size)}
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <span>
              {page + 1} / {count}
            </span>
            <button
              type="button"
              aria-label="下一页"
              disabled={disabled || page + 1 >= count}
              onClick={() => move(start + size)}
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
      {onFilter && (
        <div className="ye-actions">
          {currentFilter && (
            <button
              type="button"
              className="ye-chip"
              disabled={disabled}
              aria-label="清除筛选"
              onClick={() => {
                update('')
                setApplied('')
                onFilter('', [])
              }}
            >
              {currentFilter}
              <X size={13} aria-hidden />
            </button>
          )}
          <button
            type="button"
            className="ye-primary"
            disabled={disabled || !query || !found.length}
            onClick={() => {
              setApplied(query)
              onFilter(
                query,
                found.map((item) => item.id),
              )
            }}
          >
            <ListFilter size={15} aria-hidden />
            应用筛选{query ? ' · ' + found.length : ''}
          </button>
        </div>
      )}
    </section>
  )
}

function positions(content: string, quote: string) {
  const offsets: number[] = []
  if (!quote.trim()) return offsets
  let cursor = content.indexOf(quote)
  while (cursor >= 0) {
    offsets.push(cursor)
    cursor = content.indexOf(quote, cursor + 1)
  }
  return offsets
}
export function Citation({
  title,
  content,
  quote,
  onOpen,
  onLocate,
  disabled,
  className,
  style,
  'aria-label': label = '引用定位',
}: CitationProps) {
  const [location, locate] = useState<{
    content: string
    quote: string
    title: string
    index: number
  }>()
  const [open, expand] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const offsets = useMemo(() => positions(content, quote), [content, quote])
  const position =
    location && location.content === content && location.quote === quote && location.title === title
      ? location.index
      : 0
  const offset = offsets[position]
  const matched = offset !== undefined
  const end = offset + quote.length
  let start = matched ? Math.max(offset - 100, 0) : 0
  let stop = Math.min(content.length, matched ? end + 130 : 230)
  if (start && /[\uDC00-\uDFFF]/.test(content.charAt(start))) start--
  if (stop < content.length && /[\uDC00-\uDFFF]/.test(content.charAt(stop))) stop--
  const shortened = start > 0 || stop < content.length
  const full = open || !shortened
  const line = matched ? content.slice(0, offset).split(/\r\n|\r|\n/).length : 0
  useLayoutEffect(() => {
    const view = body.current
    if (!view) return
    const mark = view.querySelector('mark')
    if (!mark) {
      view.scrollTop = 0
      return
    }
    const rect = mark.getBoundingClientRect()
    const y = rect.top - view.getBoundingClientRect().top + view.scrollTop
    view.scrollTop = Math.max(0, y - Math.max(8, (view.clientHeight - rect.height) / 2))
  }, [content, quote, position, full])
  function go(next: number) {
    if (disabled || offsets[next] === undefined) return
    locate({ title, quote, content, index: next })
    onLocate?.(offsets[next], next)
  }
  return (
    <section
      className={['yuani-evidence', 'yuani-citation', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
    >
      <div className="ye-head">
        <span className="ye-glyph">
          <Quote size={17} aria-hidden />
        </span>
        <div className="ye-summary">
          <strong>{title || label}</strong>
          <small role="status">
            {matched
              ? '原文第 ' + line + ' 行 · 第 ' + (position + 1) + ' / ' + offsets.length + ' 处'
              : '暂无精确匹配'}
          </small>
        </div>
        {offsets.length > 1 && (
          <div className="ye-step" role="group" aria-label="切换引用位置">
            <button
              type="button"
              disabled={disabled || position === 0}
              aria-label="上一处引用"
              onClick={() => go(position - 1)}
            >
              <ChevronLeft size={16} aria-hidden />
            </button>
            <button
              type="button"
              disabled={disabled || position === offsets.length - 1}
              aria-label="下一处引用"
              onClick={() => go(position + 1)}
            >
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
      {!matched && (
        <div className="ye-warning" role="status">
          <CircleAlert size={16} aria-hidden />
          <span>
            {!content
              ? '暂无来源正文'
              : !quote.trim()
                ? '请选择要定位的引文'
                : '原文中找不到这段引文，请核对版本。'}
          </span>
        </div>
      )}
      {content && (
        <div className="ye-paper" ref={body} tabIndex={0} role="region" aria-label="来源正文">
          {matched ? (
            <>
              {!full && start > 0 && '…'}
              {content.slice(full ? 0 : start, offset)}
              <mark key={position + '-' + offset + '-' + quote}>{content.slice(offset, end)}</mark>
              {content.slice(end, full ? undefined : stop)}
              {!full && stop < content.length && '…'}
            </>
          ) : (
            content.slice(0, full ? undefined : stop) + (full ? '' : '…')
          )}
        </div>
      )}
      {(shortened || matched) && (
        <div className="ye-bar">
          {shortened ? (
            <button
              type="button"
              aria-expanded={open}
              disabled={disabled}
              onClick={() => expand(!open)}
            >
              <BookOpenText size={15} aria-hidden />
              {open ? '收起全文' : '查看全文'}
            </button>
          ) : (
            <small className="ye-located">
              <LocateFixed size={14} aria-hidden />
              已定位引文
            </small>
          )}
          {matched && onOpen && (
            <button type="button" className="ye-primary" disabled={disabled} onClick={() => onOpen()}>
              来源详情
              <ArrowUpRight size={15} aria-hidden />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
