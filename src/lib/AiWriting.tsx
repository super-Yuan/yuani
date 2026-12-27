import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Check, CircleAlert, LoaderCircle, RotateCcw, Sparkles, Square, X } from 'lucide-react'
import { Button } from './Elements.tsx'
import { Segmented } from './Segmented.tsx'

type WritingStyle = { className?: string; style?: CSSProperties; disabled?: boolean; 'aria-label'?: string }
type View = 'inline' | 'split'
export type TextDiffProps = WritingStyle & {
  before: string
  after: string
  view?: View
  onAccept?: (text: string) => void
  onReject?: () => void
}
type Segment = { kind: 'keep' | 'add' | 'remove'; text: string }

// Trim common edges first, then cap the edit matrix so large pastes stay responsive.
function changes(before: string, after: string) {
  if (before === after) return [{ kind: 'keep', text: before } satisfies Segment]
  const segments: Segment[] = []
  function append(kind: Segment['kind'], text: string) {
    if (!text) return
    const last = segments[segments.length - 1]
    if (last?.kind === kind) last.text += text
    else segments.push({ kind, text })
  }
  const a = Array.from(before)
  const b = Array.from(after)
  let start = 0
  let endA = a.length
  let endB = b.length
  while (start < Math.min(endA, endB) && a[start] === b[start]) start++
  while (start < Math.min(endA, endB) && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
  }
  append('keep', a.slice(0, start).join(''))
  const rows = endA - start + 1
  const width = endB - start + 1
  if (rows * width > 300000 || rows === 1 || width === 1) {
    append('remove', a.slice(start, endA).join(''))
    append('add', b.slice(start, endB).join(''))
  } else {
    const lcs = new Uint16Array(rows * width)
    for (let i = rows - 2; i >= 0; i--) {
      for (let j = width - 2; j >= 0; j--) {
        const p = i * width + j
        lcs[p] = a[start + i] === b[start + j] ? 1 + lcs[p + width + 1] : Math.max(lcs[p + width], lcs[p + 1])
      }
    }
    let i = 0
    let j = 0
    while (i < rows - 1 && j < width - 1) {
      const p = i * width + j
      if (a[start + i] === b[start + j]) {
        append('keep', a[start + i++])
        j++
      } else if (lcs[p + width] >= lcs[p + 1]) append('remove', a[start + i++])
      else append('add', b[start + j++])
    }
    append('remove', a.slice(start + i, endA).join(''))
    append('add', b.slice(start + j, endB).join(''))
  }
  append('keep', a.slice(endA).join(''))
  return segments
}

const layouts = [
  { value: 'inline', label: '行内' },
  { value: 'split', label: '分栏' },
]
function Comparison({ before, after, view }: { before: string; after: string; view?: View }) {
  const [local, change] = useState<View>('inline')
  const split = (view ?? local) === 'split'
  const parts = useMemo(() => changes(before, after), [before, after])
  const totals = { keep: 0, add: 0, remove: 0 }
  for (const part of parts) if (part.kind !== 'keep') totals[part.kind] += Array.from(part.text).length
  function render(side?: 'before' | 'after') {
    return parts.map((part, i) =>
      part.kind === 'remove' ? (
        side === 'after' ? null : (
          <del key={i}>{part.text}</del>
        )
      ) : part.kind === 'add' ? (
        side === 'before' ? null : (
          <ins key={i}>{part.text}</ins>
        )
      ) : (
        <span key={i}>{part.text}</span>
      ),
    )
  }
  return (
    <>
      <div className="yaw-row">
        <div className="yaw-counts" aria-label="差异统计">
          {before === after ? (
            <span>内容一致</span>
          ) : (
            <>
              <span>新增 {totals.add} 字</span>
              <span>删除 {totals.remove} 字</span>
            </>
          )}
        </div>
        {!view && before !== after && (
          <Segmented
            options={layouts}
            aria-label="对比方式"
            value={local}
            onChange={(v) => change(v as View)}
          />
        )}
      </div>
      {split && before !== after ? (
        <div className="yaw-pair" key="split">
          <div>
            <strong>原文</strong>
            <div className="yaw-copy" dir="auto">
              {before ? render('before') : '（空）'}
            </div>
          </div>
          <div>
            <strong>修改后</strong>
            <div className="yaw-copy" dir="auto">
              {after ? render('after') : '（空）'}
            </div>
          </div>
        </div>
      ) : (
        <div key="inline" className="yaw-copy" dir="auto">
          {before || after ? render() : '（空）'}
        </div>
      )}
    </>
  )
}

export function TextDiff({
  before,
  after,
  view,
  onAccept,
  onReject,
  disabled,
  className,
  style,
  'aria-label': label = '内容对比',
}: TextDiffProps) {
  const [decision, decide] = useState<'accepted' | 'rejected'>()
  useLayoutEffect(() => decide(undefined), [before, after])
  return (
    <section
      className={['yuani-text-diff', className].filter(Boolean).join(' ')}
      data-yuani-ai={
        before === after
          ? undefined
          : decision === 'accepted'
            ? 'accept'
            : decision === 'rejected'
              ? 'undo'
              : 'suggest'
      }
      style={style}
      aria-label={label}
    >
      <Comparison before={before} after={after} view={view} />
      {before !== after && (
        <div className="yaw-row">
          <span role="status" className="yaw-status">
            {decision === 'accepted'
              ? onAccept
                ? '已接受修改'
                : '已选择修改版'
              : decision === 'rejected'
                ? '已保留原文'
                : '等待核对'}
          </span>
          <div className="yaw-actions">
            {decision ? (
              <Button variant="secondary" disabled={disabled} onClick={() => decide(undefined)}>
                <RotateCcw size={15} aria-hidden />
                重新核对
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  disabled={disabled}
                  onClick={() => {
                    decide('rejected')
                    onReject?.()
                  }}
                >
                  保留原文
                </Button>
                <Button
                  disabled={disabled}
                  onClick={() => {
                    const result: unknown = onAccept?.(after)
                    if (result === false) return
                    decide('accepted')
                  }}
                >
                  <Check size={15} aria-hidden />
                  接受修改
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export type WriterMode = 'summary' | 'polish' | 'rewrite'
export type WriterTask = {
  /** True for a selection inside the source, where a list prefix would break the sentence. */
  fragment?: boolean
  text: string
  mode: WriterMode
  signal: AbortSignal
  update: (text: string) => void
}
export type AiWriterProps = WritingStyle & {
  value?: string
  defaultValue?: string
  onValueChange?: (text: string) => void
  readOnly?: boolean
  defaultMode?: WriterMode
  generate?: (task: WriterTask) => string | Promise<string>
  onApply?: (text: string) => void
}

const modes = [
  { value: 'summary', label: '摘要' },
  { value: 'polish', label: '润色' },
  { value: 'rewrite', label: '改写' },
]
const titles = { summary: '生成摘要', polish: '开始润色', rewrite: '开始改写' }
const localRules = {
  summary: '选取首句和一个关键句',
  polish: '整理标点、空格和重复用词',
  rewrite: '按语句整理成清单',
}

export function transformWriting(text: string, mode: WriterMode) {
  const clean = text.trim()
  if (mode === 'polish')
    return clean
      .replace(/[ \t]+/g, ' ')
      .replace(/[ \t]*([，。！？；：、])[ \t]*/g, '$1')
      .replace(/([，。！？；：、])\1+/g, '$1')
      .replace(/(我们|需要|可以|请|已经)\1+/g, '$1')
      .replace(/([\u3400-\u9fff])[,]/g, '$1，')
      .replace(/([\u3400-\u9fff])\.$/gm, '$1。')
  const lines = clean
    .split(/(?<=[。！？；])|\n+|(?<=[.!?])\s+/u)
    .map((s) => s.trim())
    .filter(Boolean)
  if (mode === 'rewrite')
    return lines.map((line, i) => i + 1 + '. ' + line.replace(/^\d+[.、]\s+/, '')).join('\n')
  if (lines.length <= 2) return lines[0] ?? ''
  const focus = lines.slice(1).find((s) => /截止|需|请|完成|下一步|风险|注意|待办|\d/.test(s))
  return [lines[0], focus ?? lines[lines.length - 1]].join('\n')
}
type Phase = 'idle' | 'loading' | 'regenerating' | 'preview' | 'stopped' | 'error' | 'applied' | 'discarded'
export function AiWriter({
  value,
  defaultValue = '',
  onValueChange,
  readOnly,
  disabled,
  defaultMode = 'summary',
  generate,
  onApply,
  className,
  style,
  'aria-label': label = '智能写作',
}: AiWriterProps) {
  const [local, store] = useState(defaultValue)
  const text = value ?? local
  const [mode, pick] = useState<WriterMode>(defaultMode)
  const [phase, show] = useState<Phase>('idle')
  const [proposal, preview] = useState('')
  const [localPass, setLocalPass] = useState(0)
  const request = useRef<AbortController | null>(null)
  const id = useId()
  const busy = phase === 'loading' || phase === 'regenerating'
  const review = phase === 'preview'
  const same = review && text === proposal
  function stop() {
    request.current?.abort()
    request.current = null
  }
  const prior = useRef(text)
  useLayoutEffect(() => {
    if (prior.current !== text) {
      prior.current = text
      stop()
      preview('')
      show('idle')
    }
    if (disabled && request.current) {
      stop()
      show('stopped')
    }
  }, [text, disabled])
  useLayoutEffect(() => () => stop(), [])
  function write(next: string) {
    if (value === undefined) store(next)
    onValueChange?.(next)
  }
  function apply() {
    const next = proposal
    const result: unknown = onApply?.(next)
    if (result === false) return
    if (!readOnly) {
      prior.current = next
      write(next)
    }
    preview('')
    show('applied')
  }
  async function run() {
    if (disabled || request.current || !text.trim()) return
    const job = new AbortController()
    request.current = job
    preview('')
    const retry = review || phase === 'error' || phase === 'stopped'
    show(retry ? 'regenerating' : 'loading')
    // Local transforms finish in this render. Replay just the light, preserving the diff view and focus.
    setLocalPass(!generate && retry ? localPass + 1 : 0)
    try {
      const result = generate
        ? await generate({
            text,
            mode,
            signal: job.signal,
            update: (partial) => {
              if (request.current === job && typeof partial === 'string') preview(partial)
            },
          })
        : transformWriting(text, mode)
      if (request.current !== job) return
      if (typeof result !== 'string' || !result.trim()) throw Error('empty')
      preview(result)
      show('preview')
    } catch (error) {
      if (request.current === job) {
        preview('')
        show(error instanceof DOMException && error.name === 'AbortError' ? 'stopped' : 'error')
      }
    } finally {
      if (request.current === job) request.current = null
    }
  }
  return (
    <section
      className={['yuani-ai-writer', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
    >
      <div className="yaw-row">
        <label htmlFor={id} className="yaw-title">
          <Sparkles size={17} aria-hidden />
          原文
        </label>
        <Segmented
          options={modes}
          aria-label="写作方式"
          value={mode}
          disabled={disabled || busy}
          onChange={(v) => {
            pick(v as WriterMode)
            show('idle')
            preview('')
          }}
        />
      </div>
      <div
        className="yaw-editor"
        data-yuani-ai={phase === 'applied' ? 'accept' : phase === 'discarded' ? 'undo' : undefined}
      >
        <textarea
          id={id}
          className="yuani-input"
          value={text}
          rows={4}
          placeholder="输入要处理的内容"
          readOnly={readOnly || busy}
          disabled={disabled}
          onChange={(e) => {
            write(e.currentTarget.value)
            show('idle')
            preview('')
          }}
        />
        <div className="yaw-hints">
          <span>{generate ? '应用提供生成服务' : '本地规则 · ' + localRules[mode]}</span>
          <span>{Array.from(text).length} 字</span>
        </div>
      </div>
      <div className="yaw-row">
        <span role="status" className="yaw-status">
          {busy
            ? '正在生成…'
            : phase === 'applied'
              ? onApply
                ? '已采用建议'
                : '已更新原文'
              : phase === 'discarded'
                ? '已放弃建议'
                : phase === 'stopped'
                  ? '已停止生成'
                  : review
                    ? same
                      ? '与原文一致'
                      : '请核对修改'
                    : ' '}
        </span>
        <Button
          variant={busy || review ? 'secondary' : 'primary'}
          disabled={disabled || !text.trim()}
          onClick={() => {
            if (busy) {
              stop()
              show('stopped')
              preview('')
            } else void run()
          }}
        >
          {busy ? (
            <Square size={14} aria-hidden />
          ) : review ? (
            <RotateCcw size={15} aria-hidden />
          ) : (
            <Sparkles size={15} aria-hidden />
          )}
          {busy ? '停止生成' : phase === 'error' ? '重试' : review ? '重新生成' : titles[mode]}
        </Button>
      </div>
      {phase === 'error' && (
        <div role="alert" className="yaw-error">
          <CircleAlert size={16} aria-hidden />
          未能生成有效内容，请检查服务后重试。
        </div>
      )}
      {busy && (
        <div
          aria-busy="true"
          className="yaw-stream"
          data-yuani-ai={phase === 'regenerating' ? 'regenerate' : 'scan'}
        >
          <LoaderCircle size={16} aria-hidden />
          {proposal || '正在等待返回内容…'}
        </div>
      )}
      {review && !same && (
        <div className="yaw-review" data-yuani-ai="suggest">
          {!!localPass && (
            <span key={localPass} aria-hidden className="yaw-pass" data-yuani-ai="regenerate" />
          )}
          <Comparison before={text} after={proposal} />
          <div className="yaw-actions">
            <Button
              variant="secondary"
              disabled={disabled}
              onClick={() => {
                show('discarded')
                preview('')
              }}
            >
              <X size={15} aria-hidden />
              放弃建议
            </Button>
            <Button
              disabled={
                disabled || (readOnly && !onApply) || (value !== undefined && !onApply && !onValueChange)
              }
              onClick={apply}
            >
              <Check size={15} aria-hidden />
              采用建议
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
