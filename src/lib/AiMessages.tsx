import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  CircleAlert,
  Copy,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { MarkdownView } from './MarkdownView.tsx'

export type BubbleStatus = 'loading' | 'streaming' | 'done' | 'error' | 'stopped'
export type BubbleFeedback = 'up' | 'down' | null
export type BubbleMedia = { type: 'image' | 'audio' | 'video'; src: string; label: string }
export type BubbleProps = {
  media?: readonly BubbleMedia[]
  allowRemoteMedia?: boolean
  embedded?: ReactNode
  versions?: readonly string[]
  version?: number
  onVersionChange?: (index: number) => void
  onFeedbackDetail?: (text: string) => void
  role?: 'user' | 'assistant' | 'system'
  content: string
  name?: string
  status?: BubbleStatus
  format?: 'text' | 'markdown'
  onRetry?: () => void
  feedback?: BubbleFeedback
  onFeedback?: (value: BubbleFeedback) => void
  copyable?: boolean
}
const stateLabels = {
  loading: '正在准备',
  streaming: '生成中',
  done: '',
  error: '生成失败',
  stopped: '已停止',
}

export type MessageAction = {
  id: string
  label: string
  pressed?: boolean
  disabled?: boolean
}
export type MessageActionsProps = Pick<
  BubbleProps,
  | 'content'
  | 'status'
  | 'versions'
  | 'version'
  | 'onVersionChange'
  | 'onFeedbackDetail'
  | 'onRetry'
  | 'feedback'
  | 'onFeedback'
  | 'copyable'
> & {
  items?: readonly MessageAction[]
  onAction?: (id: string) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

// Keep copy and local feedback scoped to one response, including standalone usage.
function versionIndex(versions: readonly string[] | undefined, index?: number) {
  if (!versions?.length) return 0
  return Number.isFinite(index)
    ? Math.max(0, Math.min(versions.length - 1, Math.floor(index!)))
    : versions.length - 1
}
export function MessageActions(props: MessageActionsProps) {
  const [choice, pick] = useState<number>()
  const selected = versionIndex(props.versions, props.version ?? choice)
  const busy = props.status === 'loading' || props.status === 'streaming'
  const text = busy ? props.content : (props.versions?.[selected] ?? props.content)
  function select(i: number) {
    if (props.version === undefined) pick(i)
    props.onVersionChange?.(i)
  }
  return (
    <>
      {!busy && props.versions && props.versions.length > 1 && (
        <div className="yaim-versions" role="group" aria-label="回答版本">
          <button
            type="button"
            aria-label="上一版回答"
            disabled={props.disabled || selected === 0}
            onClick={() => select(selected - 1)}
          >
            <ChevronLeft size={15} aria-hidden />
          </button>
          <span role="status">
            {selected + 1} / {props.versions.length}
          </span>
          <button
            type="button"
            aria-label="下一版回答"
            disabled={props.disabled || selected >= props.versions.length - 1}
            onClick={() => select(selected + 1)}
          >
            <ChevronRight size={15} aria-hidden />
          </button>
        </div>
      )}
      <AnswerTools key={busy ? 'busy' : 'result:' + selected + ':' + text} {...props} content={text} />
    </>
  )
}

function AnswerTools({
  content,
  status = 'done',
  onRetry,
  feedback,
  onFeedback,
  copyable = true,
  onFeedbackDetail,
  items = [],
  onAction,
  disabled,
  className,
  style,
  'aria-label': label = '消息操作',
}: MessageActionsProps) {
  const [rating, rate] = useState<BubbleFeedback>(null)
  const current = feedback === undefined ? rating : feedback
  const [message, report] = useState('')
  const [details, toggle] = useState(false)
  const [reason, note] = useState('')
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => report(''), 2300)
    return () => window.clearTimeout(timer)
  }, [message])
  async function copy() {
    try {
      await navigator.clipboard.writeText(content)
      report('已复制')
    } catch {
      report('无法复制，请手动选择文字')
    }
  }
  function vote(value: BubbleFeedback) {
    const next = value === current ? null : value
    if (feedback === undefined) rate(next)
    onFeedback?.(next)
  }
  const canRate = status === 'done' && onFeedback && !!content
  const busy = status === 'loading' || status === 'streaming'
  const canCopy = !busy && copyable && !!content
  const canExplain = status === 'done' && !!onFeedbackDetail && !!content
  if (!canExplain && !canRate && (!onRetry || busy) && !canCopy && !items.length) return null
  return (
    <div
      className={['yuani-message-actions yaim-actions', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
      style={style}
    >
      {canCopy && (
        <button type="button" title="复制原文" aria-label="复制原文" onClick={copy} disabled={disabled}>
          {message === '已复制' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
        </button>
      )}
      {canRate && (
        <>
          <button
            type="button"
            title="有帮助"
            aria-label="有帮助"
            disabled={disabled}
            aria-pressed={current === 'up'}
            onClick={() => vote('up')}
          >
            <ThumbsUp size={15} aria-hidden />
          </button>
          <button
            type="button"
            title="没帮助"
            aria-label="没帮助"
            disabled={disabled}
            aria-pressed={current === 'down'}
            onClick={() => vote('down')}
          >
            <ThumbsDown size={15} aria-hidden />
          </button>
        </>
      )}
      {!busy && onRetry && (
        <button type="button" onClick={onRetry} disabled={disabled}>
          <RefreshCw size={14} aria-hidden />
          {status === 'error' ? '重试' : '重新生成'}
        </button>
      )}
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={disabled || item.disabled || !onAction}
          aria-pressed={item.pressed}
          onClick={() => onAction?.(item.id)}
        >
          {item.label}
        </button>
      ))}
      {canExplain && (
        <button type="button" aria-expanded={details} disabled={disabled} onClick={() => toggle(!details)}>
          <MessageSquareText size={14} aria-hidden />
          详细反馈
        </button>
      )}
      {canExplain && details && (
        <div
          className="yaim-note"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              toggle(false)
            }
          }}
        >
          <textarea
            aria-label="反馈说明"
            rows={2}
            maxLength={500}
            placeholder="请说明哪里需要改进…"
            disabled={disabled}
            value={reason}
            onChange={(e) => note(e.target.value)}
          />
          <button type="button" disabled={disabled} onClick={() => toggle(false)}>
            取消
          </button>
          <button
            type="button"
            disabled={disabled || !reason.trim()}
            onClick={() => {
              onFeedbackDetail?.(reason.trim())
              note('')
              toggle(false)
              report('已提交反馈')
            }}
          >
            提交反馈
          </button>
        </div>
      )}
      <span role="status">{message}</span>
    </div>
  )
}

function sourceAllowed(item: BubbleMedia, allowRemote?: boolean) {
  const raw = item.src.trim()
  if (!raw || /[\u0000-\u001F\\]/.test(raw)) return false
  if (raw.startsWith('blob:')) return true
  if (/^data:/i.test(raw))
    return (
      /^data:(image\/(?:png|jpeg|gif|webp|avif)|audio\/(?:mpeg|ogg|wav|mp4)|video\/(?:mp4|webm));base64,/i.test(
        raw,
      ) &&
      raw
        .slice(0, 24)
        .toLowerCase()
        .startsWith('data:' + item.type + '/')
    )
  if (!/^[a-z][a-z0-9+.\-]*:/i.test(raw) && !raw.startsWith('//')) return true
  const url = webLink(raw)
  return !!url && (allowRemote || (typeof location !== 'undefined' && url.origin === location.origin))
}
function MediaPart({ item, allowRemote }: { item: BubbleMedia; allowRemote?: boolean }) {
  const [failed, fail] = useState(false)
  if (!sourceAllowed(item, allowRemote) || failed) return <small>{item.label} · 媒体不可用</small>
  if (item.type === 'image')
    return (
      <img
        alt={item.label}
        src={item.src}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => fail(true)}
      />
    )
  if (item.type === 'audio')
    return <audio aria-label={item.label} src={item.src} controls preload="none" onError={() => fail(true)} />
  return (
    <video
      aria-label={item.label}
      src={item.src}
      controls
      playsInline
      preload="metadata"
      onError={() => fail(true)}
    />
  )
}
export function Bubble({
  media,
  embedded,
  allowRemoteMedia,
  versions,
  version,
  onVersionChange,
  onFeedbackDetail,
  role = 'assistant',
  content,
  name,
  status = 'done',
  format = 'text',
  copyable = role === 'assistant',
  onRetry,
  feedback,
  onFeedback,
}: BubbleProps) {
  const busy = status === 'loading' || status === 'streaming'
  const [current, pick] = useState<number>()
  const index = versionIndex(versions, version ?? current)
  const text = busy ? content : (versions?.[index] ?? content)
  const author = name ?? (role === 'user' ? '我' : role === 'system' ? '系统' : 'AI 助手')
  return (
    <article className="yuani-bubble" data-author={role} data-status={status} aria-label={author}>
      <div className="yaim-byline" data-yuani-ai={role === 'assistant' && busy ? 'scan' : undefined}>
        {role === 'assistant' && (
          <span className="yaim-spark">
            <Sparkles size={15} aria-hidden />
          </span>
        )}
        {author}
        <span role="status">
          {busy && (
            <span className="yaim-pulse" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          )}
          {status === 'error' && <CircleAlert size={14} aria-hidden />}
          {stateLabels[status]}
        </span>
      </div>
      <div className="yaim-content" aria-busy={busy}>
        {text &&
          (format === 'markdown' ? (
            <div className="ym-reader">
              <MarkdownView text={text} />
            </div>
          ) : (
            <div className="yaim-text" key={index}>
              {text}
            </div>
          ))}
      </div>
      {!!media?.length && (
        <div className="yaim-media">
          {media.map((item, i) => (
            <MediaPart item={item} key={i + ':' + item.src} allowRemote={allowRemoteMedia} />
          ))}
        </div>
      )}
      {embedded != null && <div className="yaim-embedded">{embedded}</div>}
      {!busy && (
        <MessageActions
          versions={versions}
          version={index}
          onVersionChange={(i) => {
            if (version === undefined) pick(i)
            onVersionChange?.(i)
          }}
          onFeedbackDetail={onFeedbackDetail}
          content={content}
          status={status}
          copyable={copyable}
          onRetry={onRetry}
          feedback={feedback}
          onFeedback={onFeedback}
        />
      )}
    </article>
  )
}

export type SourceItem = {
  id: string
  title: string
  excerpt?: string
  content?: string
  page?: number
  url?: string
}
export type SourcesProps = {
  mode?: 'list' | 'inline'
  text?: string
  onLocate?: (id: string, page: number) => void
  items: readonly SourceItem[]
  title?: string
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
}

// Excerpts are plain text. Only render a link to an explicit web URL with a visible host.
function webLink(url?: string) {
  if (!url || !/^https?:\/\//i.test(url)) return
  try {
    const link = new URL(url)
    if (!link.username && !link.password && link.host) return link
  } catch {
    return
  }
}

function sourceBody(item: SourceItem, onLocate?: SourcesProps['onLocate']) {
  const { content, excerpt, page, id } = item
  const link = webLink(item.url)
  const number = page && Number.isSafeInteger(page) && page > 0 ? page : undefined
  const at = content && excerpt ? content.indexOf(excerpt) : -1
  if (link && number) link.hash = 'page=' + number
  return (
    <div className="yaim-excerpt">
      {content ? (
        <div className="yaim-original">
          {excerpt && at >= 0 ? (
            <>
              {content.slice(0, at)}
              <mark>{excerpt}</mark>
              {content.slice(at + excerpt.length)}
            </>
          ) : (
            content
          )}
        </div>
      ) : (
        excerpt && <div>{excerpt}</div>
      )}
      {content && excerpt && at < 0 && <small>原文未匹配摘录 · {excerpt}</small>}
      {number &&
        (onLocate ? (
          <button className="yaim-locate" type="button" onClick={() => onLocate(id, number)}>
            定位第 {number} 页<ArrowUpRight size={14} aria-hidden />
          </button>
        ) : (
          <small>第 {number} 页</small>
        ))}
      {link && (
        <a href={link.href} target="_blank" rel="noopener noreferrer">
          {link.host}
          <ArrowUpRight size={14} aria-hidden />
        </a>
      )}
    </div>
  )
}
export function Sources({
  mode = 'list',
  text,
  onLocate,
  items,
  title = '引用来源',
  selectedId,
  defaultSelectedId,
  onSelect,
}: SourcesProps) {
  const base = useId()
  const [chosen, choose] = useState(defaultSelectedId)
  const selected = selectedId ?? chosen
  const [collapsed, collapse] = useState<string>()
  function activate(item: SourceItem, open: boolean) {
    if (selectedId === undefined) choose(item.id)
    collapse(open ? item.id : undefined)
    onSelect?.(item.id)
  }
  if (mode === 'inline') {
    const current = items.find((item) => item.id === selected && collapsed !== item.id)
    const parts = text ? text.split(/(\[\d+\])/g) : items.map((_, i) => '[' + (i + 1) + ']')
    return (
      <section className="yuani-sources yaim-inline" aria-label={title}>
        {!items.length && <small>暂无引用来源</small>}
        <div>
          {parts.map((part, i) => {
            const match = part.match(/^\[(\d+)\]$/)
            const item = match && items[Number(match[1]) - 1]
            if (!item) return part
            return (
              <button
                type="button"
                key={i}
                aria-expanded={item === current}
                aria-label={part + ' ' + item.title}
                onClick={() => activate(item, item === current)}
              >
                {part}
              </button>
            )
          })}
        </div>
        {current && (
          <div className="yaim-inline-body" key={current.id}>
            <b>{current.title}</b>
            {sourceBody(current, onLocate)}
          </div>
        )}
      </section>
    )
  }
  return (
    <section className="yuani-sources" aria-label={title}>
      <div className="yaim-count">
        <BookOpenText size={16} aria-hidden />
        <strong>{title}</strong>
        <span>{items.length} 条</span>
      </div>
      {!items.length && <div className="yaim-empty">暂无引用来源</div>}
      {items.map((item, index) => {
        const link = webLink(item.url)
        const id = base + '-' + index
        const active = item.id === selected
        const details = !!(item.excerpt || item.content || item.page || link)
        const open = details && active && collapsed !== item.id
        return (
          <div key={item.id} className="yaim-source" data-active={active}>
            <button
              type="button"
              data-yuani-ai={active && (!details || open) ? 'link' : undefined}
              aria-expanded={details ? open : undefined}
              aria-controls={details ? id : undefined}
              aria-pressed={active}
              onClick={() => activate(item, open)}
            >
              <span className="yaim-number">{index + 1}</span>
              <span>{item.title}</span>
              {details && <ChevronDown size={16} aria-hidden />}
            </button>
            {details && (
              <div className="yaim-details" id={id} aria-hidden={!open} inert={!open}>
                <div>{sourceBody(item, onLocate)}</div>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
