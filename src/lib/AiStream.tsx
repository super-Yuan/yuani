import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Sparkles,
  Square,
} from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'
import { streamPrefix } from './aiOperations.ts'
import { highlight } from './codeHighlight.tsx'
import { MarkdownView } from './MarkdownView.tsx'
import { motionQuery, reducedMotion } from './motion.ts'

type StreamStyle = { className?: string; style?: CSSProperties; 'aria-label'?: string; disabled?: boolean }

export type ThinkStatus = 'pending' | 'running' | 'done' | 'error' | 'stopped'
export type ThinkStage = {
  id: string
  title: string
  summary?: string
  elapsed?: number
  status: ThinkStatus
}
export type ThinkProps = StreamStyle & {
  summary: string
  title?: string
  status?: ThinkStatus
  elapsed?: number
  stages?: readonly ThinkStage[]
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  onRetry?: () => void
  actions?: ReactNode
}
const phases = {
  pending: '等待开始',
  running: '处理中',
  done: '已完成',
  error: '处理失败',
  stopped: '已停止',
}
const phaseIcons = { pending: Clock3, running: Sparkles, done: Check, error: CircleAlert, stopped: Square }

// Display only the application-provided progress summary. Never derive it from an answer.
export function Think({
  summary,
  title = '思考摘要',
  stages = [],
  status = stages.some((stage) => stage.status === 'error')
    ? 'error'
    : stages.some((stage) => stage.status === 'running')
      ? 'running'
      : stages.some((stage) => stage.status === 'stopped')
        ? 'stopped'
        : stages.some((stage) => stage.status === 'pending')
          ? 'pending'
          : 'done',
  elapsed,
  expanded,
  defaultExpanded = true,
  onExpandedChange,
  onRetry,
  actions,
  disabled,
  className,
  style,
  'aria-label': label,
}: ThinkProps) {
  const id = useId()
  const [local, toggle] = useState(defaultExpanded)
  const open = expanded ?? local
  const [seconds, update] = useState<number>()
  const start = useRef<number | null>(null)
  const timed = elapsed === undefined
  useEffect(() => {
    if (!timed || status === 'pending') {
      start.current = null
      update(undefined)
      return
    }
    if (status === 'running') {
      const from = Date.now()
      start.current = from
      update(0)
      const timer = window.setInterval(() => update(Math.floor((Date.now() - from) / 1000)), 1000)
      return () => window.clearInterval(timer)
    }
    if (start.current !== null) {
      update((Date.now() - start.current) / 1000)
      start.current = null
    }
  }, [timed, status])
  const complete = stages.filter((stage) => stage.status === 'done').length
  const duration = elapsed ?? seconds
  const Icon = phaseIcons[status]
  const retry = onRetry && (status === 'error' || status === 'stopped')
  return (
    <section
      className={['yuani-think', className].filter(Boolean).join(' ')}
      aria-label={label ?? title}
      data-status={status}
      style={style}
    >
      <div className="yast-head" data-yuani-ai={status === 'running' ? 'scan' : undefined}>
        <button
          className="yast-fold"
          type="button"
          disabled={disabled}
          aria-controls={id}
          aria-expanded={open}
          onClick={() => {
            if (expanded === undefined) toggle(!open)
            onExpandedChange?.(!open)
          }}
        >
          <span className="yast-orb" key={status}>
            <Icon size={15} aria-hidden />
          </span>
          <span className="yast-title">
            <strong>{title}</strong>
            <span className="yast-meta">
              <span role="status">{phases[status]}</span>
              {!!stages.length && (
                <span>
                  · {complete} / {stages.length} 阶段
                </span>
              )}
              {duration !== undefined && Number.isFinite(duration) && duration >= 0 && (
                <span>· {Number(duration.toFixed(1))} 秒</span>
              )}
            </span>
          </span>
          <ChevronDown className="yast-chevron" size={16} aria-hidden />
        </button>
        {retry && (
          <button type="button" className="yast-action" disabled={disabled} onClick={() => onRetry()}>
            <RefreshCw size={14} aria-hidden />
            重试
          </button>
        )}
      </div>
      <div id={id} className="yast-body" aria-hidden={!open} inert={!open}>
        <div>
          <div className="yast-summary">
            {summary || (status === 'running' ? '正在准备摘要…' : '暂无摘要')}
          </div>
          {!!stages.length && (
            <div className="yast-milestones">
              <div
                className="yast-progress"
                role="progressbar"
                aria-label="公开阶段进度"
                aria-valuenow={complete}
                aria-valuemin={0}
                aria-valuemax={stages.length}
              >
                <i style={{ transform: 'scaleX(' + complete / stages.length + ')' }} />
              </div>
              <ol>
                {stages.map((stage, i) => (
                  <li key={stage.id} data-phase={stage.status}>
                    <span className="yast-counter">
                      {stage.status === 'done' ? <Check size={13} aria-hidden /> : i + 1}
                    </span>
                    <div>
                      <strong>{stage.title}</strong>
                      {stage.summary && <div>{stage.summary}</div>}
                    </div>
                    <span>
                      {phases[stage.status]}
                      {stage.elapsed !== undefined && Number.isFinite(stage.elapsed) && stage.elapsed >= 0
                        ? ' · ' + Number(stage.elapsed.toFixed(2)) + ' 秒'
                        : ''}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {actions && <div className="yast-extra">{actions}</div>}
        </div>
      </div>
    </section>
  )
}

export type StreamPart = { index: number; start: number; end: number; text: string }
// Select complete source blocks (including multi-line tables and fenced code), never DOM text.
function streamParts(content: string) {
  const parts: StreamPart[] = []
  let start = -1,
    end = 0,
    fence = ''
  for (const line of content.matchAll(/[^\n]+(?:\n|$)|\n/g)) {
    const raw = line[0].trimEnd()
    if (!raw && !fence) {
      if (start !== -1) parts.push({ index: parts.length, start, end, text: content.slice(start, end) })
      start = -1
      continue
    }
    if (start === -1) start = line.index
    end = line.index + line[0].replace(/\r?\n$/, '').length
    const token = raw.match(/^\s*(\x60{3,}|~{3,}|\$\$)/)?.[1]
    if (
      token &&
      (!fence || token === fence) &&
      !(token === '$$' && raw.trim().length > 2 && raw.endsWith('$$'))
    )
      fence = fence ? '' : token
  }
  if (start !== -1) parts.push({ index: parts.length, start, end, text: content.slice(start, end) })
  return parts
}

const symbols = new Map(
  Object.entries({
    pi: 'π',
    alpha: 'α',
    beta: 'β',
    gamma: 'γ',
    theta: 'θ',
    sigma: 'σ',
    Delta: 'Δ',
    mu: 'μ',
    delta: 'δ',
    lambda: 'λ',
    times: '×',
    cdot: '·',
    div: '÷',
    pm: '±',
    leq: '≤',
    geq: '≥',
    neq: '≠',
    approx: '≈',
    infty: '∞',
    sum: '∑',
    int: '∫',
    to: '→',
    prod: '∏',
  }),
)
// Parse a bounded subset of common mathematical notation into native MathML.
// Commands never become element names or attributes. Fall back to the source on an incomplete expression.
function mathContent(formula: string): ReactNode {
  if (formula.length > 1024) return null
  const tokens = formula.match(/\\[a-zA-Z]+|\\%|\d+(?:\.\d+)?|[^\s]/gu) ?? []
  let at = 0
  let nextKey = 0
  const node = (name: string, children: ReactNode[]) => createElement(name, { key: nextKey++ }, children)
  function atom(depth: number): ReactNode {
    if (depth > 24 || at >= tokens.length) throw Error()
    const t = tokens[at++]
    if (t === '{') {
      const child = sequence(depth + 1)
      if (tokens[at++] !== '}') throw Error()
      return child
    }
    if (t === '\\frac') return node('mfrac', [atom(depth + 1), atom(depth + 1)])
    if (t === '\\sqrt') return node('msqrt', [atom(depth + 1)])
    if (t === '\\%') return node('mo', ['%'])
    if (t[0] === '\\') {
      const sign = symbols.get(t.slice(1))
      if (!sign) throw Error()
      return node('mo', [sign])
    }
    if (t === '}' || t === '^' || t === '_') throw Error()
    return node(/^\d/.test(t) ? 'mn' : /^\p{L}/u.test(t) ? 'mi' : 'mo', [t])
  }
  function sequence(depth: number): ReactNode {
    const parts: ReactNode[] = []
    while (at < tokens.length && tokens[at] !== '}') {
      const base = atom(depth)
      let sub: ReactNode, sup: ReactNode
      while (tokens[at] === '_' || tokens[at] === '^') {
        const type = tokens[at++]
        if (type === '_' && !sub) sub = atom(depth + 1)
        else if (type === '^' && !sup) sup = atom(depth + 1)
        else throw Error()
      }
      parts.push(
        sub && sup
          ? node('msubsup', [base, sub, sup])
          : sub
            ? node('msub', [base, sub])
            : sup
              ? node('msup', [base, sup])
              : base,
      )
    }
    if (!parts.length) throw Error()
    return node('mrow', parts)
  }
  try {
    const math = sequence(0)
    return at === tokens.length ? math : null
  } catch {
    return null
  }
}
function renderFormula(source: string): ReactNode {
  const block = source.startsWith('$$')
  const formula = source.slice(block ? 2 : 1, block ? -2 : -1)
  const math = mathContent(formula)
  return math
    ? createElement('math', { display: block ? 'block' : 'inline', 'aria-label': formula }, math)
    : source
}

function richCode(source: string, language: string) {
  const lang = language.split(/\s/)[0].toLowerCase()
  const mode = /^(js|jsx|ts|tsx|javascript|typescript)$/.test(lang)
    ? 'javascript'
    : lang === 'json' || lang === 'html' || lang === 'css'
      ? lang
      : 'plaintext'
  return (
    <pre className="yast-code">
      {lang && <span className="yast-language">{lang}</span>}
      <code>{highlight(source, mode)}</code>
    </pre>
  )
}

function StreamEdit({
  source,
  onRegenerate,
  disabled,
  busy,
}: {
  source: string
  onRegenerate: (part: StreamPart) => void
  disabled?: boolean
  busy?: boolean
}) {
  const [position, move] = useState(-1)
  const blocks = streamParts(source)
  if (!blocks.length) return null
  const index = Math.min(blocks.length - 1, position)
  const selected = blocks[index]
  return (
    <div className="yast-edit">
      {selected ? (
        <>
          <div className="yast-controls">
            <span role="status">
              第 {index + 1} / {blocks.length} 段
            </span>
            <button
              type="button"
              className="yast-action"
              disabled={disabled || busy || !index}
              onClick={() => move(index - 1)}
            >
              上一段
            </button>
            <button
              type="button"
              className="yast-action"
              disabled={disabled || busy || index === blocks.length - 1}
              onClick={() => move(index + 1)}
            >
              下一段
            </button>
          </div>
          <pre className="yast-preview" key={selected.start}>
            {selected.text}
          </pre>
          <div className="yast-controls">
            <button
              type="button"
              className="yast-action"
              disabled={disabled || busy}
              onClick={() => move(-1)}
            >
              取消
            </button>
            <button
              type="button"
              className="yast-action"
              disabled={disabled || busy}
              onClick={() => onRegenerate(selected)}
            >
              <RefreshCw size={14} aria-hidden />
              {busy ? '正在重新生成' : '重新生成此段'}
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="yast-action" disabled={disabled || busy} onClick={() => move(0)}>
          <RefreshCw size={14} aria-hidden />
          {busy ? '正在重新生成' : '局部重新生成'}
        </button>
      )}
    </div>
  )
}

export type StreamCheckpoint = { content: string; offset: number; signal: AbortSignal }
export type StreamTextProps = StreamStyle & {
  interruption?: 'stopped' | 'error'
  errorMessage?: string
  onResume?: (checkpoint: StreamCheckpoint) => void | Promise<void>
  onStop?: () => void
  content: string
  format?: 'text' | 'markdown'
  streaming?: boolean
  speed?: number
  controls?: boolean
  paused?: boolean
  defaultPaused?: boolean
  onPausedChange?: (paused: boolean) => void
  onFinish?: (text: string) => void
  onSkip?: () => void
  onRegenerate?: (part: StreamPart) => void
  regenerating?: boolean
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : undefined
function advance(text: string, offset: number, count: number) {
  const rest = text.slice(offset)
  if (rest.length <= count) return text.length
  // Consume grapheme clusters instead of slicing a surrogate pair or a joined emoji.
  for (const item of graphemes?.segment(rest) ?? rest) {
    offset += typeof item === 'string' ? item.length : item.segment.length
    if (--count <= 0) break
  }
  return offset
}

export function StreamText({
  content,
  interruption,
  errorMessage,
  onResume,
  onStop,
  format = 'text',
  streaming = false,
  speed = 32,
  controls = false,
  paused,
  defaultPaused = false,
  onPausedChange,
  onFinish,
  onSkip,
  onRegenerate,
  regenerating,
  disabled,
  className,
  style,
  'aria-label': label = '流式文本',
}: StreamTextProps) {
  const host = useRef<HTMLDivElement>(null)
  const { t } = useYuaniLocale()
  const job = useRef<AbortController | null>(null)
  const [resuming, reconnect] = useState(false)
  const [failure, report] = useState('')
  useLayoutEffect(() => () => {
    const previous = job.current
    job.current = null
    previous?.abort()
  }, [])
  useLayoutEffect(() => { report('') }, [interruption, content])
  async function resume() {
    if (!onResume || job.current || disabled || !interruption) return
    const controller = new AbortController()
    job.current = controller
    reconnect(true)
    report('')
    try {
      await onResume({ content, offset: content.length, signal: controller.signal })
    } catch (error) {
      if (controller === job.current)
        report((error instanceof Error && error.message) || t('续接失败，请重试'))
    } finally {
      if (controller === job.current) {
        job.current = null
        reconnect(false)
      }
    }
  }
  function stop() {
    const controller = job.current
    job.current = null
    controller?.abort()
    reconnect(false)
    onStop?.()
  }
  const [reduce, setReduced] = useState(false)
  const [local, hold] = useState(defaultPaused)
  const [skip, jump] = useState(false)
  const [shown, show] = useState('')
  const source = useRef(content)
  const patch = useRef<{ source: string; part: StreamPart } | null>(null)
  const finished = useRef<string | undefined>(undefined)
  const rate = Number.isFinite(speed) ? Math.max(0, Math.min(240, speed)) : 32
  const stopped = (paused ?? local) && !skip
  const visible = content.startsWith(shown) ? shown : ''
  const waiting = visible !== content
  const busy = waiting || (streaming && !interruption)
  // Keep the completed prefix in a memoized MarkdownView. During a stream only
  // the unfinished tail needs tokenization. Always parse the final answer as one document.
  const split = format === 'markdown' && busy && visible.length < 64000 ? streamPrefix(visible) : 0
  const instant = skip || rate === 0 || reduce
  useLayoutEffect(() => {
    const media = window.matchMedia?.(motionQuery)
    const sync = () => setReduced(reducedMotion(host.current))
    const settings = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(sync)
    for (let node = host.current?.parentElement; node; node = node.parentElement) {
      if (node.classList.contains('yuani-config'))
        settings?.observe(node, { attributes: true, attributeFilter: ['data-yuani-motion'] })
    }
    sync()
    media?.addEventListener('change', sync)
    return () => {
      media?.removeEventListener('change', sync)
      settings?.disconnect()
    }
  }, [])

  // Keep the animation clock alive when data arrives faster than the display rate.
  useLayoutEffect(() => {
    const replaced = !content.startsWith(source.current)
    source.current = content
    const request = patch.current
    if (request && request.source !== content) {
      patch.current = null
      const { source: original, part } = request
      if (content.startsWith(original.slice(0, part.start)) && content.endsWith(original.slice(part.end))) {
        show(content)
        return
      }
    }
    if (replaced) {
      show((reduce || rate === 0) && !(paused ?? defaultPaused) ? content : '')
      jump(false)
      hold(defaultPaused)
    } else if (instant && !stopped) show(content)
  }, [content, defaultPaused, paused, instant, stopped, reduce, rate])
  const playing = waiting && !stopped && !instant
  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    function tick(time: number) {
      const amount = Math.floor(((time - last) * rate) / 1000)
      if (amount > 0) {
        last += (amount * 1000) / rate
        const text = source.current
        show((prev) => text.slice(0, advance(text, text.startsWith(prev) ? prev.length : 0, amount)))
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [playing, rate])

  useEffect(() => {
    if (interruption || busy || !content) finished.current = undefined
    else if (finished.current !== content) {
      finished.current = content
      onFinish?.(content)
    }
  }, [busy, content, onFinish, interruption])
  function pause(value: boolean) {
    if (paused === undefined) hold(value)
    onPausedChange?.(value)
  }
  const description =
    interruption ? (interruption === 'error' ? t('连接中断') : t('已停止')) : stopped && busy ? '已暂停' : streaming ? '接收中' : waiting ? '播放中' : content ? '已完成' : '等待文本'
  return (
    <div
      ref={host}
      className={['yuani-stream-text', className].filter(Boolean).join(' ')}
      data-status={interruption ?? (stopped && busy ? 'paused' : busy ? 'streaming' : 'done')}
      role="group"
      aria-label={label}
      style={style}
    >
      <div
        className="yast-output"
        aria-live="polite"
        aria-busy={busy && !stopped}
        data-yuani-ai={busy && !stopped ? 'scan' : undefined}
      >
        {!visible && busy ? (
          <span aria-hidden className="yast-wait">
            <i />
            <i />
            <i />
          </span>
        ) : format === 'markdown' && visible ? (
          <div className="ym-reader">
            {split > 0 && <MarkdownView key="stable" text={visible.slice(0, split)} renderFormula={renderFormula} renderCode={richCode} />}
            {split < visible.length && <MarkdownView key="tail" text={visible.slice(split)} renderFormula={renderFormula} renderCode={richCode} />}
          </div>
        ) : (
          <div className="yast-plain">{visible}</div>
        )}
      </div>
      {interruption && (
        <div className="yast-recovery" data-error={interruption === 'error' || undefined}>
          <span role={interruption === 'error' || failure ? 'alert' : 'status'}>
            {failure || errorMessage || description}
          </span>
          {onResume && (
            <button type="button" className="yast-action" disabled={disabled || resuming}
              aria-busy={resuming} onClick={resume}>
              <RefreshCw size={14} aria-hidden />
              {resuming ? '正在续接' : interruption === 'error' ? '重试并续接' : '继续生成'}
            </button>
          )}
        </div>
      )}
      {onRegenerate && content && !busy && !interruption && (
        <StreamEdit
          key={content}
          source={content}
          disabled={disabled}
          busy={regenerating}
          onRegenerate={(part) => {
            patch.current = { source: content, part }
            onRegenerate(part)
          }}
        />
      )}
      {((controls && (!interruption || waiting)) || (streaming && onStop && !interruption)) && (
        <div className="yast-controls">
          {!interruption && <span role="status">{description}</span>}
          {streaming && onStop && !interruption && (
            <button type="button" className="yast-action" disabled={disabled} onClick={stop}>
              <Square size={13} aria-hidden />停止生成
            </button>
          )}
          {controls && busy && !skip && (
            <>
              <button
                type="button"
                className="yast-action"
                disabled={disabled}
                onClick={() => pause(!stopped)}
              >
                {stopped ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
                {stopped ? '继续' : '暂停'}
              </button>
              <button
                type="button"
                className="yast-action"
                disabled={disabled}
                onClick={() => {
                  if (stopped) pause(false)
                  jump(true)
                  onSkip?.()
                }}
              >
                <SkipForward size={14} aria-hidden />
                跳过动画
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
