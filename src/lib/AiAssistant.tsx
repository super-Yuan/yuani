import { useEffect, useRef, useState } from 'react'
import { Archive, ArchiveRestore, Check, ChevronLeft, ChevronRight, FolderInput, History, ListChecks, LoaderCircle, MessageCircle, Pencil, Pin, PinOff, Plus, Search, Sparkles, Trash2, X } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'
import { Bubble, Sources } from './AiMessages.tsx'
import { Sender, Prompts } from './AiInput.tsx'
import { searchRecords, type AssistantRecord } from './assistantSearch.ts'
export { searchRecords, type AssistantRecord } from './assistantSearch.ts'

export type ConversationItem = {
  id: string
  title: string
  summary?: string
  pinned?: boolean
  time?: string
  group?: string
  archived?: boolean
}
export type ConversationsProps = {
  items: readonly ConversationItem[]
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
  onPin?: (id: string, pinned: boolean) => void
  onNew?: () => void
  groups?: readonly string[]
  onRename?: (id: string, title: string) => unknown
  onArchive?: (ids: string[], archived: boolean) => unknown
  onDelete?: (ids: string[]) => unknown
  onMove?: (ids: string[], group: string) => unknown
  pagination?: { page: number; pageSize: number; total: number }
  onPageChange?: (page: number, query: string, archived: boolean) => void
  loading?: boolean
  searchable?: boolean
  'aria-label'?: string
}
export function Conversations({
  items,
  selectedId,
  defaultSelectedId,
  onSelect,
  onPin,
  onNew,
  onArchive,
  onMove,
  onRename,
  onDelete,
  groups,
  pagination,
  onPageChange,
  loading,
  searchable = true,
  'aria-label': label = '会话列表',
}: ConversationsProps) {
  const { t } = useYuaniLocale()
  const [query, setQuery] = useState('')
  const [limit, show] = useState(40)
  const [archived, view] = useState(false)
  const [manage, toggle] = useState(false)
  const [marked, mark] = useState<string[]>([])
  const [panel, display] = useState<'move' | 'delete' | 'rename'>()
  const [title, rename] = useState('')
  const [pending, lock] = useState(false)
  const [error, warn] = useState(false)
  const task = useRef(false)
  const busy = !!loading || pending
  const actions = !!(onDelete || onArchive || onMove)
  const page = Math.max(1, Math.floor(pagination?.page || 1))
  const pages = Math.max(1, Math.ceil((pagination?.total || 0) / Math.max(1, pagination?.pageSize || 1)))
  function clear() {
    mark([])
    display(undefined)
    warn(false)
  }
  function go(next: number, text = query, archive = archived) {
    if (task.current) return
    clear()
    setQuery(text)
    view(archive)
    show(40)
    if (pagination) onPageChange?.(next, text, archive)
  }
  function type(text: string) {
    go(1, text)
  }
  async function apply(action: () => unknown) {
    if (busy || task.current) return
    task.current = true
    lock(true)
    warn(false)
    try {
      if (await action() === false) warn(true)
      else clear()
    } catch {
      warn(true)
    } finally {
      task.current = false
      lock(false)
    }
  }
  const [active, select] = useState(defaultSelectedId)
  const current = selectedId ?? active
  const term = searchable ? query.trim().toLowerCase() : ''
  const shown = pagination ? items : items
    .filter((item) => (!onArchive || !!item.archived === archived) &&
      (item.title + ' ' + (item.summary ?? '') + ' ' + (item.group ?? '')).toLowerCase().includes(term))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  const visible = pagination ? shown : shown.slice(0, limit)
  const checked = marked.filter((id) => visible.some((item) => item.id === id))
  const chosen = visible.filter((item) => checked.includes(item.id))
  const sections = new Map<string, ConversationItem[]>()
  for (const item of visible) {
    const key = item.group ?? ''
    const group = sections.get(key) ?? []
    group.push(item)
    sections.set(key, group)
  }
  const destinations = Array.from(new Set(groups ?? items.map((item) => item.group ?? ''))).filter(Boolean)
  const confirm = panel === 'rename' && chosen.length === 1 ? chosen[0] : undefined
  const all = checked.length === visible.length && checked.length > 0
  const batch = (id: string) => {
    display(undefined)
    warn(false)
    mark(checked.includes(id) ? checked.filter((v) => v !== id) : [...checked, id])
  }
  return (
    <section className="yai-sessions" aria-label={label} aria-busy={busy} onKeyDown={(event) => {
      if (event.key !== 'Escape' || pending || (!manage && !panel)) return
      event.stopPropagation()
      if (!panel) toggle(false)
      clear()
    }}>
      {(searchable || onNew) && (
        <div className="yai-find">
          {searchable && (
            <label>
              <Search size={15} aria-hidden />
              <input
                aria-label="搜索会话"
                placeholder="搜索会话"
                disabled={pending}
                maxLength={120}
                value={query}
                onChange={(e) => type(e.currentTarget.value)}
              />
              {query && (
                <button type="button" disabled={pending} aria-label="清除搜索" onClick={() => type('')}>
                  <X size={14} />
                </button>
              )}
            </label>
          )}
          {onNew && (
            <button
              type="button"
              disabled={busy}
              aria-label="新建会话"
              onClick={() => {
                type('')
                onNew()
              }}
            >
              <Plus size={16} />
              {!searchable && '新建会话'}
            </button>
          )}
        </div>
      )}
      {actions && (
        <div className="yai-organize">
          {onArchive && (
            <button type="button" aria-pressed={archived} disabled={busy} onClick={() => go(1, query, !archived)}>
              <Archive size={15} aria-hidden />{t('已归档')}
            </button>
          )}
          <button type="button" aria-pressed={manage} disabled={busy} onClick={() => { clear(); toggle(!manage) }}>
            <ListChecks size={16} aria-hidden />{manage ? t('退出管理') : t('批量管理')}
          </button>
          {busy && <LoaderCircle className="yai-progress" size={16} aria-label={t('加载中')} />}
        </div>
      )}
      {manage && (
        <div className="yai-organize yai-batch">
          <button type="button" disabled={busy || !visible.length} aria-pressed={all} onClick={() => {
            clear()
            if (!all) mark(visible.map((item) => item.id))
          }}>
            {all ? t('取消全选') : t('全选本页')} · {checked.length}
          </button>
          {onMove && <button type="button" disabled={busy || !checked.length} onClick={() => display('move')}>
            <FolderInput size={14} aria-hidden />{t('移至分组')}
          </button>}
          {onArchive && <button type="button" disabled={busy || !checked.length} onClick={() => {
            display(undefined)
            void apply(() => onArchive(checked, !archived))
          }}>
            {archived ? <ArchiveRestore size={14} aria-hidden /> : <Archive size={14} aria-hidden />}
            {archived ? t('取消归档') : t('归档')}
          </button>}
          {onDelete && <button type="button" disabled={busy || !checked.length} onClick={() => display('delete')}>
            <Trash2 size={14} aria-hidden />{t('删除')}
          </button>}
        </div>
      )}
      {panel && checked.length > 0 && (
        <div className="yai-organize yai-confirm">
          {onRename && confirm && (
            <>
              <input
                autoFocus aria-label={t('会话标题')} maxLength={120} value={title} disabled={busy}
                onChange={(event) => rename(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
                  event.preventDefault()
                  if (title.trim()) void apply(() => onRename(confirm.id, title.trim()))
                }}
              />
              <button type="button" disabled={busy || !title.trim()} onClick={() => void apply(() => onRename(confirm.id, title.trim()))}>
                <Check size={15} aria-hidden />{t('保存')}
              </button>
            </>
          )}
          {panel === 'move' && onMove && [...destinations, ''].map((group) => (
            <button key={group} type="button" disabled={busy || chosen.every((item) => (item.group ?? '') === group)}
              onClick={() => void apply(() => onMove(checked, group))}>
              {group || t('未分组')}
            </button>
          ))}
          {panel === 'delete' && onDelete && (
            <>
              <span>{t('确认删除所选会话？')} · {checked.length}</span>
              <button type="button" className="yai-danger" disabled={busy}
                onClick={() => void apply(() => onDelete(checked))}>{t('确认删除')}</button>
            </>
          )}
          <button type="button" disabled={busy} onClick={() => { display(undefined); warn(false); if (!manage) clear() }}>
            {t('取消')}
          </button>
        </div>
      )}
      {error && <small role="alert">{t('操作未完成，请重试。')}</small>}
      <div className="yai-session-list">
        {Array.from(sections, ([group, rows]) => (
          <div className="yai-section" key={group}>
          {(group || sections.size > 1) && <div className="yai-group-name">{group || t('未分组')}</div>}
          {rows.map((item) => (
          <div key={item.id} className="yai-session" data-active={manage ? checked.includes(item.id) : current === item.id}>
            <button
              type="button"
              aria-pressed={manage ? checked.includes(item.id) : current === item.id}
              disabled={busy}
              onClick={() => {
                if (manage) return batch(item.id)
                select(item.id)
                onSelect?.(item.id)
              }}
            >
              {manage ? (
                <span className="yai-tick" aria-hidden>{checked.includes(item.id) && <Check size={13} />}</span>
              ) : <span>{item.pinned ? <Pin size={15} /> : <MessageCircle size={15} />}</span>}
              <span>
                <strong>{item.title}</strong>
                {item.summary && <small>{item.summary}</small>}
              </span>
              {item.time && <small>{item.time}</small>}
            </button>
            {onRename && !manage && (
              <button type="button" disabled={busy} aria-label={t('重命名') + ' ' + item.title} onClick={() => {
                warn(false)
                rename(item.title)
                mark([item.id])
                display('rename')
              }}>
                <Pencil size={14} aria-hidden />
              </button>
            )}
            {onPin && !manage && (
              <button
                type="button"
                disabled={busy}
                aria-label={(item.pinned ? '取消置顶' : '置顶') + item.title}
                onClick={() => onPin(item.id, !item.pinned)}
              >
                {item.pinned ? <PinOff size={14} /> : <Pin size={14} />}
              </button>
            )}
          </div>
          ))}
          </div>
        ))}
        {!pagination && shown.length > limit && (
          <button type="button" onClick={() => show(limit + 40)}>
            加载更多会话（剩余 {shown.length - limit} 条）
          </button>
        )}
        {!shown.length && <p role="status">{loading ? t('加载中') : term ? '未找到匹配会话' : '暂无会话'}</p>}
      </div>
      {pagination && (
        <div className="yai-organize yai-pages">
          <button type="button" aria-label={t('上一页')} disabled={!onPageChange || busy || page <= 1} onClick={() => go(page - 1)}>
            <ChevronLeft size={15} aria-hidden />
          </button>
          <small aria-live="polite">{page} / {pages}</small>
          <button type="button" aria-label={t('下一页')} disabled={!onPageChange || busy || page >= pages} onClick={() => go(page + 1)}>
            <ChevronRight size={15} aria-hidden />
          </button>
        </div>
      )}
    </section>
  )
}
export type AssistantAnswer = { content: string; sourceIds?: readonly string[] }
export type AssistantRequest = { signal: AbortSignal; update: (text: string) => void }
export type AssistantProps = {
  records?: readonly AssistantRecord[]
  title?: string
  prompts?: readonly string[]
  placeholder?: string
  selectedId?: string
  onSourceSelect?: (id: string) => void
  onAsk?: (question: string, request: AssistantRequest) => Promise<AssistantAnswer>
  onFeedback?: (question: string, value: 'up' | 'down' | null) => void
}
type Turn = {
  id: number
  question: string
  answer?: AssistantAnswer
  status: 'loading' | 'streaming' | 'done' | 'error' | 'stopped'
  feedback?: 'up' | 'down' | null
}

export function Assistant({
  records = [],
  title = '数据助手',
  prompts,
  placeholder,
  selectedId,
  onSourceSelect,
  onAsk,
  onFeedback,
}: AssistantProps) {
  const [draft, type] = useState('')
  const [history, save] = useState<Turn[]>([])
  const [previous, expand] = useState(false)
  const controller = useRef<AbortController | null>(null)
  const counter = useRef(0)
  const current = history[history.length - 1]
  const busy = current?.status === 'loading' || current?.status === 'streaming'
  useEffect(() => () => controller.current?.abort(), [])
  function clear() {
    controller.current?.abort()
    controller.current = null
    type('')
    save([])
    expand(false)
  }
  function stop() {
    controller.current?.abort()
    controller.current = null
    save((rows) => rows.map((row) => (row.id === current?.id ? { ...row, status: 'stopped' } : row)))
  }
  async function ask(question: string, retry = false) {
    if (controller.current || !question.trim()) return
    const id = ++counter.current
    const turn: Turn = { id, question: question.trim(), status: onAsk ? 'loading' : 'done' }
    save((rows) => [...(retry ? rows.slice(0, -1) : rows).slice(-9), turn])
    expand(false)
    if (!onAsk) return
    const job = new AbortController()
    controller.current = job
    const patch = (change: Partial<Turn>) => {
      if (controller.current === job && !job.signal.aborted)
        save((rows) => rows.map((row) => (row.id === id ? { ...row, ...change } : row)))
    }
    try {
      const result = await onAsk(turn.question, {
        signal: job.signal,
        update: (text) => patch({ status: 'streaming', answer: { content: text } }),
      })
      if (!result?.content?.trim()) throw Error('empty')
      patch({ status: 'done', answer: result })
    } catch {
      patch({ status: 'error', answer: { content: '暂时无法完成回答，请稍后重试。' } })
    } finally {
      if (controller.current === job) controller.current = null
    }
  }
  const ideas =
    prompts ?? [...new Set(records.map((r) => r.group).filter((x): x is string => !!x))].slice(0, 4)
  const suggestions = (
    prompts === undefined && !ideas.length ? records.slice(0, 3).map((row) => row.title) : ideas
  )
    .filter(Boolean)
    .slice(0, 6)
  const results = !current
    ? []
    : onAsk
      ? [...new Set(current.answer?.sourceIds ?? [])]
          .slice(0, 10)
          .map((id) => records.find((r) => r.id === id))
          .filter((r): r is AssistantRecord => !!r)
      : searchRecords(records, current.question)
  const first = results[0]
  const local = first
    ? (first.content || first.title).slice(0, 1200) +
      ((first.content || first.title).length > 1200 ? '…' : '')
    : '没有匹配的资料。试试更短的关键词，或调整页面筛选条件。'
  return (
    <section className="yai-assistant" aria-label={title}>
      <div className="yai-head">
        <span className="yai-spark">
          <Sparkles size={18} aria-hidden />
        </span>
        <div>
          <strong>{title}</strong>
          <small>{onAsk ? '自定义应答' : '本地检索 · ' + records.length + ' 条资料'}</small>
        </div>
        {!!history.length && (
          <button type="button" aria-label="新对话" title="新对话" onClick={clear}>
            <Plus size={17} />
          </button>
        )}
      </div>
      {history.length > 1 && (
        <div className="yai-history">
          <button type="button" aria-expanded={previous} onClick={() => expand(!previous)}>
            <History size={13} />
            {previous ? '收起' : '回看'}之前的 {history.length - 1} 次提问
          </button>
          {previous &&
            history.slice(0, -1).map((row) => (
              <details key={row.id}>
                <summary>{row.question}</summary>
                <p>
                  {row.answer?.content ??
                    (onAsk
                      ? '未完成'
                      : searchRecords(records, row.question)[0]?.content || '当前资料没有匹配结果。')}
                </p>
              </details>
            ))}
        </div>
      )}
      {current ? (
        <div className="yai-exchange" key={current.id}>
          <Bubble role="user" content={current.question} copyable={false} />
          <Bubble
            name={onAsk ? title : first ? '原文摘录' : '检索结果'}
            status={current.status}
            content={onAsk ? (current.answer?.content ?? '') : local}
            format={onAsk ? 'markdown' : 'text'}
            onRetry={onAsk && !busy ? () => void ask(current.question, true) : undefined}
            feedback={current.feedback ?? null}
            onFeedback={
              onFeedback
                ? (value) => {
                    save((rows) =>
                      rows.map((row) => (row.id === current.id ? { ...row, feedback: value } : row)),
                    )
                    onFeedback(current.question, value)
                  }
                : undefined
            }
          />
          {!!results.length && (
            <Sources
              key={current.id}
              selectedId={selectedId}
              items={results.map((row) => ({
                id: row.id,
                title: row.title,
                excerpt: row.content.slice(0, 300),
              }))}
              onSelect={onSourceSelect}
            />
          )}
        </div>
      ) : (
        <div className="yai-intro">
          <strong>{onAsk ? '想了解什么？' : '想查哪条资料？'}</strong>
          <span>
            {onAsk ? '输入问题，或选择下方建议。' : '输入标题、分类或正文中的关键词，查看原文和出处。'}
          </span>
        </div>
      )}
      {!!suggestions.length && !busy && (
        <Prompts
          mode="chips"
          selectedId=""
          items={suggestions.map((label, i) => ({ id: String(i), label }))}
          onSelect={(id) => void ask(suggestions[Number(id)])}
        />
      )}
      <Sender
        placeholder={placeholder ?? (onAsk ? '输入问题…' : '输入检索关键词…')}
        aria-label="向助手提问"
        value={draft}
        onValueChange={type}
        busy={busy}
        onStop={stop}
        onSend={(q) => void ask(q)}
        maxLength={500}
      />
    </section>
  )
}
