import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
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
  Bookmark,
  Ellipsis,
  Pencil,
  Share2,
  TextSelect,
  RefreshCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { versionIndex, answerText, sourceRanges } from './messageModel.ts'
import { useYuaniLocale } from './localeContext.ts'
import { MarkdownView } from './MarkdownView.tsx'

export type BubbleStatus = 'loading' | 'streaming' | 'done' | 'error' | 'stopped'
export type BubbleFeedback = 'up' | 'down' | null
export type BubbleMedia = { type: 'image' | 'audio' | 'video'; src: string; label: string }
type MessageVersion = { content: string; media?: readonly BubbleMedia[]; embedded?: ReactNode; format?: 'text' | 'markdown' }
type AnswerOperations = {
  onEdit?: (text: string, version: number) => void | Promise<void>
  onRegenerate?: (part: { start: number; end: number; text: string; version: number }) => void | Promise<void>
  onShare?: (text: string, version: number) => void | Promise<void>
  bookmarked?: boolean
  onBookmarkChange?: (value: boolean, version: number) => void
  copySelection?: boolean
  menu?: boolean
  items?: readonly MessageAction[]
  onAction?: (id: string) => void
}
export type BubbleProps = AnswerOperations & {
  media?: readonly BubbleMedia[]
  allowRemoteMedia?: boolean
  embedded?: ReactNode
  versions?: readonly (string | MessageVersion)[]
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
> & AnswerOperations & {
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

// Keep copy and local feedback scoped to one response, including standalone usage.
export function MessageActions(props: MessageActionsProps) {
  const [choice, pick] = useState<number>()
  const selected = versionIndex(props.versions, props.version ?? choice)
  const busy = props.status === 'loading' || props.status === 'streaming'
  const text = busy ? props.content : answerText(props.versions?.[selected], props.content)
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
      <AnswerTools key={busy ? 'busy' : 'result:' + selected + ':' + text} {...props} content={text} version={selected} />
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
  onEdit,
  onShare,
  onRegenerate,
  onBookmarkChange,
  bookmarked,
  copySelection,
  menu,
  version = 0,
  disabled: blocked,
  className,
  style,
  'aria-label': label = '消息操作',
}: MessageActionsProps) {
  const { t } = useYuaniLocale()
  const [pending, wait] = useState(false)
  const [error, warn] = useState(false)
  const [mode, open] = useState<'edit' | 'part' | 'more'>()
  const [draft, edit] = useState(content)
  const [range, selectRange] = useState({ start:0, end:0 })
  const [saved, bookmark] = useState(false)
  const pinned = bookmarked ?? saved
  const disabled = blocked || pending
  const source = useRef<HTMLTextAreaElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const running = useRef(false)
  function close() {
    open(undefined)
    warn(false)
    trigger.current?.focus({preventScroll:true})
  }
  function show(button: HTMLButtonElement, next: 'edit'|'part'|'more') {
    trigger.current = button
    toggle(false)
    edit(content)
    selectRange({start:0,end:0})
    warn(false)
    open(mode === next ? undefined : next)
  }
  useEffect(() => {
    if (mode === 'edit' || mode === 'part') source.current?.focus({preventScroll:true})
  }, [mode])
  async function run(action: () => void | Promise<void>) {
    if (running.current || blocked) return
    running.current = true
    wait(true)
    warn(false)
    try {
      await action()
      close()
    } catch {
      warn(true)
    } finally {
      running.current = false
      wait(false)
    }
  }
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
  async function copy(value = content) {
    try {
      await navigator.clipboard.writeText(value)
      report(t('已复制'))
    } catch {
      report(t('无法复制，请手动选择文字'))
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
  const enabled = !busy && !!content
  const canSelect = onRegenerate || copySelection
  if (!(enabled && (canSelect || onShare || onEdit || onBookmarkChange)) && !canExplain && !canRate && (!onRetry || busy) && !canCopy && !items.length) return null
  return (
    <div
      className={['yuani-message-actions yaim-actions', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
      style={style}
      onKeyDown={e => {
        if (mode === 'more' && e.key === 'Escape') {
          e.stopPropagation()
          close()
        }
      }}
    >
      {canCopy && (
        <button type="button" title="复制原文" aria-label="复制原文" onClick={() => void copy()} disabled={disabled}>
          {message === t('已复制') ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
        </button>
      )}
      {enabled && onEdit && (
        <button type="button" disabled={disabled} aria-expanded={mode === 'edit'} aria-label="编辑重发" title="编辑重发"
          onClick={e => show(e.currentTarget, 'edit')}><Pencil size={15} aria-hidden /></button>
      )}
      {enabled && canSelect && (
        <button type="button" disabled={disabled} aria-expanded={mode === 'part'} aria-label="选择片段" title="选择片段"
          onClick={e => show(e.currentTarget, 'part')}><TextSelect size={15} aria-hidden /></button>
      )}
      {enabled && onBookmarkChange && (
        <button type="button" aria-label="收藏回答" title="收藏回答" aria-pressed={pinned} disabled={disabled}
          onClick={() => {
            if (bookmarked === undefined) bookmark(!pinned)
            onBookmarkChange(!pinned, version)
          }}><Bookmark size={15} fill={pinned ? 'currentColor' : 'none'} aria-hidden /></button>
      )}
      {enabled && onShare && (
        <button type="button" disabled={disabled} aria-label="分享回答" title="分享回答"
          onClick={() => void run(() => onShare(content, version))}><Share2 size={15} aria-hidden /></button>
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
      {menu && items.length > 0 && (
        <button type="button" aria-label="更多消息操作" aria-expanded={mode === 'more'} disabled={disabled}
          onClick={e=>show(e.currentTarget, 'more')}><Ellipsis size={16} aria-hidden /></button>
      )}
      {(!menu || mode === 'more') && items.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={disabled || item.disabled || !onAction}
          aria-pressed={item.pressed}
          onClick={() => { if (menu) close(); onAction?.(item.id) }}
        >
          {item.label}
        </button>
      ))}
      {canExplain && (
        <button type="button" aria-expanded={details} disabled={disabled} onClick={() => { open(undefined); toggle(!details) }}>
          <MessageSquareText size={14} aria-hidden />
          详细反馈
        </button>
      )}
      {(mode === 'edit' || mode === 'part') && (
        <div className="yaim-note yaim-revision" onKeyDown={e => {
          if (e.key === 'Escape' && !pending) {
            e.stopPropagation()
            e.preventDefault()
            close()
          }
        }}>
          <textarea ref={source} rows={4} aria-label={mode === 'edit' ? '编辑消息' : '选取原文片段'}
            value={draft} disabled={blocked} readOnly={mode === 'part' || pending}
            onChange={e => edit(e.target.value)}
            onSelect={e => selectRange({start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd})}
            onKeyUp={e => selectRange({start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd})}
            onPointerUp={e => selectRange({start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd})}
          />
          {mode === 'part' && <small>{range.end - range.start || t('请先选择文字')}</small>}
          <button type="button" disabled={disabled} onClick={close}>取消</button>
          {mode === 'edit' && onEdit && <button type="button" disabled={disabled || !draft.trim()}
            onClick={() => void run(() => onEdit(draft, version))}>保存并重发</button>}
          {mode === 'part' && copySelection && <button type="button" disabled={disabled || range.end <= range.start}
            onClick={() => void copy(content.slice(range.start,range.end))}>复制片段</button>}
          {mode === 'part' && onRegenerate && <button type="button" disabled={disabled || range.end <= range.start}
            onClick={() => void run(() => onRegenerate({ ...range, version, text:content.slice(range.start,range.end) }))}>
            局部重新生成
          </button>}
        </div>
      )}
      {pending && <span role="status">正在提交…</span>}
      {error && <span role="alert">操作失败，请重试</span>}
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
              report(t('已提交反馈'))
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
  media: initialMedia,
  embedded: initialEmbedded,
  allowRemoteMedia,
  versions,
  version,
  onVersionChange,
  onFeedbackDetail,
  role = 'assistant',
  content,
  name,
  status = 'done',
  format: initialFormat = 'text',
  copyable = role === 'assistant',
  onRetry,
  feedback,
  onFeedback,
  ...operations
}: BubbleProps) {
  const busy = status === 'loading' || status === 'streaming'
  const [current, pick] = useState<number>()
  const index = versionIndex(versions, version ?? current)
  const active = busy ? undefined : versions?.[index]
  const part = typeof active === 'object' ? active : undefined
  const text = answerText(active, content)
  const media = part?.media ?? initialMedia
  const embedded = part && 'embedded' in part ? part.embedded : initialEmbedded
  const format = part?.format ?? initialFormat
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
        <div className="yaim-media" key={"media"+index}>
          {media.map((item, i) => (
            <MediaPart item={item} key={i + ':' + item.src} allowRemote={allowRemoteMedia} />
          ))}
        </div>
      )}
      {embedded != null && <div className="yaim-embedded" key={"embed"+index}>{embedded}</div>}
      {!busy && (
        <MessageActions
          {...operations}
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
  reference?: number
  ranges?: readonly {start:number;end:number}[]
  excerpt?: string
  content?: string
  page?: number
  url?: string
}
export type SourcesProps = {
  onRangeLocate?: (id: string, start: number, end: number) => void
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

function SourceBody({item,onLocate,onRangeLocate}: Pick<SourcesProps,'onLocate'|'onRangeLocate'> & {item:SourceItem}) {
  const [index, move] = useState(0)
  const original = useRef<HTMLDivElement>(null)
  const { content, excerpt, page, id } = item
  const link = webLink(item.url)
  const number = page && Number.isSafeInteger(page) && page > 0 ? page : undefined
  const ranges = sourceRanges(content ?? '', excerpt, item.ranges)
  const current = Math.min(index, ranges.length - 1)
  function focus(i:number) {
    if (!ranges[i]) return
    move(i)
    const el = original.current
    const mark = el?.querySelectorAll('mark')[i]
    if (el && mark) el.scrollTop = mark.offsetTop - el.clientHeight / 2 + mark.offsetHeight / 2
    onRangeLocate?.(id, ranges[i].start, ranges[i].end)
  }
  if (link && number) link.hash = 'page=' + number
  return (
    <div className="yaim-excerpt">
      {content ? (
        <div className="yaim-original" ref={original}>
          {ranges.map(({start,end}, i) => (
            <span key={start}>
              {content.slice(i ? ranges[i-1].end : 0, start)}
              <mark aria-current={i === current ? 'true' : undefined}>{content.slice(start,end)}</mark>
            </span>
          ))}
          {content.slice(ranges.at(-1)?.end ?? 0)}
        </div>
      ) : (
        excerpt && <div>{excerpt}</div>
      )}
      {ranges.length > 0 && (ranges.length > 1 || onRangeLocate) && (
        <div className="yaim-hits">
          {ranges.length > 1 && (
            <>
              <button type="button" aria-label="上一处摘录" disabled={current === 0} onClick={() => focus(current-1)}>
                <ChevronLeft size={14} aria-hidden />
              </button>
              <span role="status">{current+1} / {ranges.length}</span>
              <button type="button" aria-label="下一处摘录" disabled={current === ranges.length-1} onClick={() => focus(current+1)}>
                <ChevronRight size={14} aria-hidden />
              </button>
            </>
          )}
          {onRangeLocate && <button type="button" onClick={() => focus(current)}>定位片段</button>}
        </div>
      )}
      {content && excerpt && !ranges.length && <small>原文未匹配摘录 · {excerpt}</small>}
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
  onRangeLocate,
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
  const reserved = new Set(items.map(item => item.reference).filter((n):n is number => !!n && Number.isSafeInteger(n) && n>0))
  const references = new Map<number,SourceItem>()
  let cursor = 1
  const numbers = items.map(item => {
    const n = item.reference
    if (n && reserved.has(n) && !references.has(n)) {
      references.set(n, item)
      return n
    }
    while (reserved.has(cursor)) cursor++
    references.set(cursor,item)
    return cursor++
  })
  if (mode === 'inline') {
    const current = items.find((item) => item.id === selected && collapsed !== item.id)
    const parts = text ? text.split(/(\[\d+\])/g) : numbers.map(n => '[' + n + ']')
    return (
      <section className="yuani-sources yaim-inline" aria-label={title}>
        {!items.length && <small>暂无引用来源</small>}
        <div>
          {parts.map((part, i) => {
            const match = part.match(/^\[(\d+)\]$/)
            const item = match && references.get(Number(match[1]))
            if (!item) return part
            return (
              <button
                type="button"
                key={i}
                aria-expanded={item.id === current?.id}
                aria-label={part + ' ' + item.title}
                onClick={() => activate(item, item.id === current?.id)}
              >
                {part}
              </button>
            )
          })}
        </div>
        {current && (
          <div className="yaim-inline-body" key={current.id}>
            <b>{current.title}</b>
            <SourceBody item={current} onLocate={onLocate} onRangeLocate={onRangeLocate} />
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
              <span className="yaim-number">{numbers[index]}</span>
              <span>{item.title}</span>
              {details && <ChevronDown size={16} aria-hidden />}
            </button>
            {details && (
              <div className="yaim-details" id={id} aria-hidden={!open} inert={!open}>
                <div><SourceBody item={item} onLocate={onLocate} onRangeLocate={onRangeLocate} /></div>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
