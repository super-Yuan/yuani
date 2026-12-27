import { useEffect, useRef, useState } from 'react'
import { History, MessageCircle, Pin, PinOff, Plus, Search, Sparkles, X } from 'lucide-react'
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
}
export type ConversationsProps = {
  items: readonly ConversationItem[]
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
  onPin?: (id: string, pinned: boolean) => void
  onNew?: () => void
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
  searchable = true,
  'aria-label': label = '会话列表',
}: ConversationsProps) {
  const [query, setQuery] = useState('')
  const [limit, show] = useState(40)
  function type(text: string) {
    setQuery(text)
    show(40)
  }
  const [active, select] = useState(defaultSelectedId)
  const current = selectedId ?? active
  const term = searchable ? query.trim().toLowerCase() : ''
  const shown = items
    .filter((item) => (item.title + ' ' + (item.summary ?? '')).toLowerCase().includes(term))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  return (
    <section className="yai-sessions" aria-label={label}>
      {(searchable || onNew) && (
        <div className="yai-find">
          {searchable && (
            <label>
              <Search size={15} aria-hidden />
              <input
                aria-label="搜索会话"
                placeholder="搜索会话"
                maxLength={120}
                value={query}
                onChange={(e) => type(e.currentTarget.value)}
              />
              {query && (
                <button type="button" aria-label="清除搜索" onClick={() => type('')}>
                  <X size={14} />
                </button>
              )}
            </label>
          )}
          {onNew && (
            <button
              type="button"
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
      <div className="yai-session-list">
        {shown.slice(0, limit).map((item) => (
          <div key={item.id} className="yai-session" data-active={current === item.id}>
            <button
              type="button"
              aria-pressed={current === item.id}
              onClick={() => {
                select(item.id)
                onSelect?.(item.id)
              }}
            >
              <span>{item.pinned ? <Pin size={15} /> : <MessageCircle size={15} />}</span>
              <span>
                <strong>{item.title}</strong>
                {item.summary && <small>{item.summary}</small>}
              </span>
              {item.time && <small>{item.time}</small>}
            </button>
            {onPin && (
              <button
                type="button"
                aria-label={(item.pinned ? '取消置顶' : '置顶') + item.title}
                onClick={() => onPin(item.id, !item.pinned)}
              >
                {item.pinned ? <PinOff size={14} /> : <Pin size={14} />}
              </button>
            )}
          </div>
        ))}
        {shown.length > limit && (
          <button type="button" onClick={() => show(limit + 40)}>
            加载更多会话（剩余 {shown.length - limit} 条）
          </button>
        )}
        {!shown.length && <p role="status">{term ? '未找到匹配会话' : '暂无会话'}</p>}
      </div>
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
