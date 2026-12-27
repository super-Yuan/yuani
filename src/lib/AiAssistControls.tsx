import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUp,
  ChartNoAxesColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Command,
  CornerDownLeft,
  LoaderCircle,
  PenLine,
  ScanText,
  Sparkles,
  TextSearch,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { PromptItem } from './AiInput.tsx'
import { Button, Checkbox, Input } from './Elements.tsx'
import { Radio } from './Choice.tsx'

type AssistStyle = {
  disabled?: boolean
  busy?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
type TextControl = AssistStyle & {
  value?: string
  defaultValue?: string
  onChange?: (text: string) => void
  placeholder?: string
}
const actionIcons: Record<NonNullable<PromptItem['icon']>, LucideIcon> = {
  sparkles: Sparkles,
  search: TextSearch,
  chart: ChartNoAxesColumn,
  write: PenLine,
}
function assistClass(name: string, extra?: string) {
  return ['yuani-assist', 'yuani-' + name, extra].filter(Boolean).join(' ')
}
const inlineDefaults: readonly PromptItem[] = [
  { id: 'summarize', label: '提炼要点', icon: 'sparkles' },
  { id: 'rewrite', label: '润色', icon: 'write' },
]
export type InlineRange = { start: number; end: number }
// A textarea counts CRLF as a single character. Keep offsets in the caller's original text.
function sourceOffset(value: string, offset: number) {
  if (!value.includes('\r\n')) return offset
  let start = value.indexOf('\r\n')
  while (start >= 0 && start < offset) {
    offset++
    start = value.indexOf('\r\n', start + 2)
  }
  return offset
}
export type InlineAssistantProps = TextControl & {
  context?: string
  actions?: readonly PromptItem[]
  readOnly?: boolean
  onSelectionChange?: (selection: InlineRange) => void
  onAction?: (id: string, selected: string, range: InlineRange) => void
  onTransform?: (
    id: string,
    selected: string,
    range: InlineRange,
    signal: AbortSignal,
  ) => string | Promise<string>
  onAccept?: (next: string, range: InlineRange) => void
}
type Proposal = { original: string; context?: string; action: string; range: InlineRange; next: string }
export function InlineAssistant({
  value,
  defaultValue = '',
  onChange,
  actions = inlineDefaults,
  context,
  onAction,
  onTransform,
  onAccept,
  onSelectionChange,
  disabled,
  readOnly,
  busy,
  placeholder = '输入内容，选中文字后使用下方操作',
  className,
  style,
  'aria-label': label = '行内 AI 助手',
}: InlineAssistantProps) {
  const [local, setLocal] = useState(defaultValue)
  const text = value ?? local
  const [selection, select] = useState<{ text: string; context?: string; range: InlineRange }>()
  const [pending, wait] = useState('')
  const [preview, show] = useState<Proposal>()
  const [error, report] = useState('')
  const current = useRef<AbortController | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const area = useId()
  const hint = useId()
  const locked = !!disabled || !!busy
  const range =
    selection && selection.text === text && selection.context === context ? selection.range : undefined
  const selected = range && range.start !== range.end ? range : { start: 0, end: text.length }
  const subset = text.slice(selected.start, selected.end)
  const proposal =
    preview &&
    preview.original === text &&
    preview.context === context &&
    !locked &&
    actions.some((item) => item.id === preview.action && !item.disabled)
      ? preview
      : undefined
  function reset() {
    current.current?.abort()
    current.current = null
    show(undefined)
    wait('')
    report('')
  }
  useLayoutEffect(() => {
    reset()
    select(undefined)
    return () => current.current?.abort()
  }, [text, context, locked])
  function update(next: string) {
    reset()
    select(undefined)
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  function track(input: HTMLTextAreaElement) {
    if (input.value !== text.replace(/\r\n?/g, '\n')) return
    const start = sourceOffset(text, input.selectionStart)
    const end = sourceOffset(text, input.selectionEnd)
    if (range?.start === start && range.end === end) return
    if ((start !== end || selected === range) && (proposal || pending)) reset()
    const next = { start, end }
    select({ text, context, range: next })
    onSelectionChange?.(next)
  }
  async function run(item: PromptItem) {
    if (!subset.trim() || locked || item.disabled || current.current) return
    reset()
    const controller = new AbortController()
    current.current = controller
    try {
      onAction?.(item.id, subset, selected)
      if (!onTransform) return
      wait(item.id)
      const next = await onTransform(item.id, subset, selected, controller.signal)
      if (controller.signal.aborted) return
      if (typeof next !== 'string' || !next.trim()) throw Error('没有返回建议')
      show({ original: text, context, range: selected, action: item.id, next })
    } catch (error) {
      if (!controller.signal.aborted && !(error instanceof DOMException && error.name === 'AbortError'))
        report('未能生成建议，请检查输入后重试。')
    } finally {
      if (current.current === controller) {
        current.current = null
        wait('')
      }
    }
  }
  function accept(item: Proposal) {
    const { start, end } = item.range
    const next = text.slice(0, start) + item.next + text.slice(end)
    if (!readOnly) update(next)
    else reset()
    onAccept?.(next, item.range)
    field.current?.focus()
  }
  return (
    <section
      role="group"
      className={assistClass('inline-assistant', className)}
      aria-label={label}
      style={style}
      data-disabled={disabled || undefined}
      aria-busy={busy || !!pending}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (preview || pending)) {
          e.preventDefault()
          e.stopPropagation()
          reset()
          field.current?.focus()
        }
      }}
    >
      <div className="yassist-title">
        <ScanText size={16} aria-hidden />
        <strong>{context || label}</strong>
        <span id={hint} aria-live="polite" className="yassist-meta">
          {selected === range ? '选中 ' + subset.length + ' 字' : '全文 · ' + text.length + ' 字'}
        </span>
      </div>
      <div className="yassist-editor" data-yuani-ai={pending || busy ? 'scan' : undefined}>
        <textarea
          id={area}
          ref={field}
          rows={3}
          value={text}
          aria-label={label}
          aria-describedby={hint}
          readOnly={readOnly || busy}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => update(e.currentTarget.value)}
          onSelect={(e) => track(e.currentTarget)}
          onPointerUp={(e) => track(e.currentTarget)}
          onKeyUp={(e) => track(e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
              e.preventDefault()
              const first = actions.find((a) => !a.disabled)
              if (first && (onTransform || onAction)) void run(first)
            }
          }}
        />
        <div
          className="yassist-toolrow"
          data-selected={selected === range || undefined}
          role="group"
          aria-label="选区操作"
        >
          {actions.map((item) => {
            const Icon = actionIcons[item.icon ?? 'sparkles']
            return (
              <button
                type="button"
                className="yassist-action"
                key={item.id}
                aria-controls={area}
                disabled={
                  locked || !!pending || !subset.trim() || item.disabled || (!onAction && !onTransform)
                }
                title={item.description}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void run(item)}
              >
                {pending === item.id ? (
                  <LoaderCircle size={15} className="yassist-spin" aria-hidden />
                ) : (
                  <Icon size={15} aria-hidden />
                )}
                {item.label}
              </button>
            )
          })}
          {pending && (
            <button type="button" className="yassist-mini" aria-label="停止生成" onClick={reset}>
              <X size={15} />
            </button>
          )}
          {selected === range && !pending && (
            <button
              type="button"
              className="yassist-mini"
              aria-label="取消选区"
              onClick={() => {
                const caret = text.slice(0, selected.end).replace(/\r\n?/g, '\n').length
                field.current?.setSelectionRange(caret, caret)
                select(undefined)
                onSelectionChange?.({ start: selected.end, end: selected.end })
                reset()
                field.current?.focus()
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
      {error && (
        <span role="alert" className="yassist-error">
          {error}
        </span>
      )}
      {proposal && (
        <div className="yassist-response" data-yuani-ai="suggest">
          <strong>
            <Sparkles size={15} aria-hidden />
            建议内容
          </strong>
          <p aria-live="polite">{proposal.next}</p>
          <div className="yassist-footer">
            <Button
              variant="secondary"
              onClick={() => {
                reset()
                field.current?.focus()
              }}
            >
              忽略
            </Button>
            {(!readOnly || onAccept) && (
              <Button icon={<Check size={15} />} onClick={() => accept(proposal)}>
                {readOnly
                  ? '采纳建议'
                  : proposal.range.end - proposal.range.start === text.length
                    ? '替换全文'
                    : '替换选区'}
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export type AiSuggestionProps = TextControl & {
  suggestions?: readonly string[]
  onAccept?: (text: string) => void
  onDismiss?: () => void
  onRequest?: (value: string, signal: AbortSignal) => Promise<readonly string[]>
  debounce?: number
  readOnly?: boolean
  maxLength?: number
}
const empty: readonly string[] = []
type Suggestions = { prefix: string; items: readonly string[]; failed?: boolean }
export function AiSuggestion({
  value,
  defaultValue = '',
  suggestions = empty,
  onRequest,
  debounce = 300,
  onChange,
  onAccept,
  onDismiss,
  readOnly,
  maxLength,
  disabled,
  busy,
  placeholder = '输入内容',
  className,
  style,
  'aria-label': label = '智能建议',
}: AiSuggestionProps) {
  const [local, write] = useState(defaultValue)
  const [pos, move] = useState(0)
  const [dismissed, hide] = useState<string>()
  const [result, receive] = useState<Suggestions>()
  const [composition, compose] = useState(false)
  const [atEnd, place] = useState(true)
  const [retry, reload] = useState(0)
  const field = useRef<HTMLTextAreaElement>(null)
  const mirror = useRef<HTMLDivElement>(null)
  const hint = useId()
  const text = value ?? local
  const inactive = !!readOnly || !!disabled || !!busy || composition
  const limit =
    maxLength === undefined || !Number.isFinite(maxLength) ? undefined : Math.max(0, Math.floor(maxLength))
  const prefix = text.replace(/\r\n?/g, '\n')
  const remote = !!onRequest
  const request = useRef(onRequest)
  request.current = onRequest
  const delay = Number.isFinite(debounce) ? Math.max(0, debounce) : 300
  const wanted = remote && !inactive && dismissed !== text
  useEffect(() => {
    if (!wanted) return
    const controller = new AbortController()
    receive(undefined)
    const timer = setTimeout(async () => {
      try {
        const items = await request.current?.(text, controller.signal)
        if (!controller.signal.aborted) receive({ prefix: text, items: items ?? empty })
      } catch {
        if (!controller.signal.aborted) receive({ prefix: text, items: empty, failed: true })
      }
    }, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [wanted, text, delay, retry])
  useLayoutEffect(() => {
    move(0)
    if (field.current && document.activeElement === field.current) track(field.current)
    else place(true)
    hide(undefined)
  }, [text])
  const ready = !!result && result.prefix === text
  const failed = wanted && ready && result?.failed
  const pending = !!busy || (wanted && !ready)
  const source = remote ? (ready ? result.items : empty) : suggestions
  const items = Array.from(
    new Set(
      source
        .map((s) => s.replace(/\r\n?/g, '\n'))
        .filter(
          (s) =>
            s.startsWith(prefix) && s.length > prefix.length && (limit === undefined || s.length <= limit),
        ),
    ),
  )
  const current = pos % Math.max(items.length, 1)
  const completion = items[current]
  const suffix = !inactive && atEnd && dismissed !== text && completion ? completion.slice(prefix.length) : ''
  const status = pending
    ? '正在获取建议'
    : failed
      ? '建议加载失败'
      : suffix
        ? '按 Tab 采纳' + (items.length > 1 ? ' · ' + (current + 1) + ' / ' + items.length : '')
        : dismissed === text
          ? '已忽略建议'
          : !atEnd
            ? '移到末尾查看建议'
            : '继续输入'
  function sync(input: HTMLTextAreaElement) {
    if (mirror.current) mirror.current.scrollTop = input.scrollTop
  }
  useLayoutEffect(() => {
    if (field.current) sync(field.current)
  }, [prefix, suffix])
  function put(next: string) {
    if (value === undefined) write(next)
    onChange?.(next)
  }
  function accept() {
    if (!suffix) return
    put(completion)
    onAccept?.(completion)
    field.current?.focus()
  }
  function cycle(step: number) {
    move((current + items.length + step) % items.length)
    field.current?.focus()
  }
  function dismiss() {
    hide(text)
    onDismiss?.()
    field.current?.focus()
  }
  function track(el: HTMLTextAreaElement) {
    place(el.selectionStart === el.value.length && el.selectionEnd === el.value.length)
  }
  return (
    <div
      className={assistClass('ai-suggestion', className)}
      style={style}
      data-disabled={disabled || undefined}
    >
      <div className="yassist-editor" data-yuani-ai={pending ? 'scan' : undefined}>
        <div className="yassist-write">
          <div aria-hidden ref={mirror} className="yassist-mirror">
            <span>{prefix}</span>
            {suffix && <i key={completion}>{suffix}</i>}
            {'\u200b'}
          </div>
          <textarea
            value={text}
            ref={field}
            rows={2}
            aria-label={label}
            aria-describedby={hint}
            maxLength={limit}
            placeholder={suffix ? '' : placeholder}
            disabled={disabled}
            readOnly={readOnly || busy}
            onScroll={(e) => sync(e.currentTarget)}
            onSelect={(e) => track(e.currentTarget)}
            onPointerUp={(e) => track(e.currentTarget)}
            onKeyUp={(e) => track(e.currentTarget)}
            onCompositionStart={() => compose(true)}
            onCompositionEnd={() => compose(false)}
            onChange={(e) => {
              put(e.currentTarget.value)
              track(e.currentTarget)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || inactive || e.shiftKey || e.ctrlKey || e.metaKey) return
              const target = e.currentTarget
              if (
                target.selectionStart !== target.value.length ||
                target.selectionEnd !== target.value.length
              )
                return
              if (e.key === 'Escape' && (suffix || pending)) {
                e.preventDefault()
                e.stopPropagation()
                dismiss()
                return
              }
              if (!suffix) return
              if (e.key === 'Tab' && !e.altKey) {
                e.preventDefault()
                accept()
              }
              if (e.altKey && items.length > 1 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault()
                cycle(e.key === 'ArrowDown' ? 1 : -1)
              }
            }}
          />
        </div>
        <div className="yassist-toolbar">
          <span id={hint} role="status" className="yassist-status">
            {pending ? (
              <LoaderCircle size={15} className="yassist-spin" aria-hidden />
            ) : (
              <Sparkles size={15} aria-hidden />
            )}
            {readOnly && !busy ? '只读' : status}
          </span>
          <span className="yassist-visually-hidden" aria-live="polite">
            {suffix ? '建议补全 ' + suffix : ''}
          </span>
          {suffix && items.length > 1 && (
            <div className="yassist-cycle">
              <button
                type="button"
                aria-label="上一条建议"
                className="yassist-mini"
                onClick={() => cycle(-1)}
              >
                <ChevronLeft size={15} />
              </button>
              <button type="button" aria-label="下一条建议" className="yassist-mini" onClick={() => cycle(1)}>
                <ChevronRight size={15} />
              </button>
            </div>
          )}
          {suffix && (
            <div className="yassist-cycle">
              <button type="button" aria-label="忽略建议" className="yassist-mini" onClick={dismiss}>
                <X size={15} />
              </button>
              <button type="button" className="yassist-action" onClick={accept}>
                <Check size={15} aria-hidden />
                采纳
              </button>
            </div>
          )}
          {!inactive && dismissed === text && (
            <button type="button" className="yassist-action" onClick={() => hide(undefined)}>
              恢复建议
            </button>
          )}
          {failed && (
            <button type="button" className="yassist-action" onClick={() => reload((n) => n + 1)}>
              重试
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export type ClarificationProps = AssistStyle & {
  question: string
  options: readonly PromptItem[]
  multiple?: boolean
  allowCustom?: boolean
  max?: number
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (ids: string[]) => void
  customValue?: string
  defaultCustom?: string
  onCustomChange?: (custom: string) => void
  onSubmit?: (ids: string[], custom: string) => void
  submitLabel?: string
}
export function Clarification({
  question,
  options,
  multiple,
  allowCustom,
  max,
  value,
  defaultValue = empty,
  onChange,
  customValue,
  defaultCustom = '',
  onCustomChange,
  onSubmit,
  submitLabel = '确认选择',
  disabled,
  busy,
  className,
  style,
  'aria-label': label,
}: ClarificationProps) {
  const [local, save] = useState(defaultValue)
  const [extra, write] = useState(defaultCustom)
  const name = useId()
  const title = useId()
  const hint = useId()
  const locked = !!disabled || !!busy
  const limit = multiple
    ? max !== undefined && Number.isFinite(max)
      ? Math.max(1, Math.floor(max))
      : Infinity
    : 1
  const eligible = new Set(options.filter((o) => !o.disabled).map((o) => o.id))
  const ids = Array.from(new Set(value ?? local))
    .filter((id) => eligible.has(id))
    .slice(0, limit)
  const custom = allowCustom ? (customValue ?? extra) : ''
  const disabledSubmit = locked || (!ids.length && !custom.trim()) || !onSubmit
  const status = multiple ? '已选 ' + ids.length + (limit < Infinity ? ' / ' + limit : ' 项') : '单选'
  function choose(id: string) {
    const next = !multiple ? [id] : ids.includes(id) ? ids.filter((key) => key !== id) : [...ids, id]
    if (locked || !eligible.has(id) || next.length > limit) return
    if (value === undefined) save(next)
    onChange?.(next)
  }
  function submit() {
    if (!disabledSubmit) onSubmit?.(ids, custom.trim())
  }
  return (
    <section
      className={assistClass('clarification', className)}
      style={style}
      data-disabled={disabled || undefined}
      aria-label={label}
      aria-labelledby={label ? undefined : title}
      aria-busy={!!busy}
      onKeyDown={(e) => {
        if (!e.nativeEvent.isComposing && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault()
          submit()
        }
      }}
    >
      <div className="yassist-title">
        <CircleHelp size={17} aria-hidden />
        <strong id={title}>{question}</strong>
        <span className="yassist-meta" id={hint} role="status">
          {status}
        </span>
      </div>
      <div
        role={multiple ? 'group' : 'radiogroup'}
        className="yassist-choices"
        aria-labelledby={title}
        aria-describedby={hint}
      >
        {options.map((item) => {
          const checked = ids.includes(item.id)
          const blocked = locked || item.disabled || (multiple && !checked && ids.length >= limit)
          const Icon = actionIcons[item.icon ?? 'sparkles']
          return (
            <label
              key={item.id}
              className="yassist-choice"
              data-active={checked || undefined}
              data-blocked={blocked || undefined}
            >
              {multiple ? (
                <Checkbox
                  aria-label={item.label}
                  disabled={blocked}
                  checked={checked}
                  onChange={() => choose(item.id)}
                />
              ) : (
                <Radio
                  aria-label={item.label}
                  disabled={blocked}
                  name={name}
                  checked={checked}
                  onChange={() => choose(item.id)}
                />
              )}
              {item.icon && <Icon aria-hidden size={16} />}
              <span className="yassist-copy">
                <strong>{item.label}</strong>
                {item.description && <small>{item.description}</small>}
              </span>
            </label>
          )
        })}
      </div>
      {allowCustom && (
        <Input
          aria-label="补充说明"
          placeholder="输入其他需求或补充说明"
          value={custom}
          disabled={locked}
          onChange={(e) => {
            const next = e.currentTarget.value
            if (customValue === undefined) write(next)
            onCustomChange?.(next)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && !e.ctrlKey && !e.metaKey) {
              e.preventDefault()
              submit()
            }
          }}
        />
      )}
      <div className="yassist-footer">
        {multiple && (
          <span className="yassist-status">{ids.length === limit ? '已达上限，可取消后重选' : '可多选'}</span>
        )}
        <Button disabled={disabledSubmit} loading={busy} icon={<ArrowRight size={15} />} onClick={submit}>
          {submitLabel}
        </Button>
      </div>
    </section>
  )
}

export type AiCommandItem = PromptItem & { keywords?: string; group?: string; confirm?: boolean }
export type AiCommandProps = TextControl & {
  items: readonly AiCommandItem[]
  context?: string
  onExecute?: (id: string, query: string) => void
  onSubmit?: (query: string) => void
}
type Confirmation = { id: string; query: string; context?: string; label: string }
export function AiCommand({
  items,
  context,
  value,
  defaultValue = '',
  onChange,
  onExecute,
  onSubmit,
  disabled,
  busy,
  className,
  style,
  placeholder = '搜索指令',
  'aria-label': label = 'AI 指令中心',
}: AiCommandProps) {
  const [local, write] = useState(defaultValue)
  const [active, highlight] = useState<string>()
  const [confirm, ask] = useState<Confirmation>()
  const search = useRef<HTMLInputElement>(null)
  const popup = useId()
  const hint = useId()
  const query = value ?? local
  const keywords = query.trim().toLowerCase().split(/\s+/)
  const locked = !!disabled || !!busy
  const matches = items.filter((item) => {
    const content = [item.label, item.description, item.group, item.keywords].join(' ').toLowerCase()
    return keywords.every((word) => content.includes(word))
  })
  const available = matches.filter((item) => !item.disabled && onExecute)
  const current = available.find((item) => item.id === active) ?? available[0]
  const pending =
    confirm && confirm.query === query && confirm.context === context && !locked
      ? available.find((item) => item.id === confirm.id && item.label === confirm.label && item.confirm)
      : undefined
  const selected = pending ?? current
  const target = selected ? popup + '-' + matches.indexOf(selected) : undefined
  const canSend = !!onSubmit && !!query.trim() && !locked
  useLayoutEffect(() => {
    ask(undefined)
    highlight(undefined)
  }, [query, context, locked])
  useLayoutEffect(() => {
    if (target && document.activeElement === search.current) {
      const option = document.getElementById(target)
      const list = option?.parentElement
      if (list && option) {
        const a = option.getBoundingClientRect()
        const b = list.getBoundingClientRect()
        if (a.top < b.top) list.scrollTop -= b.top - a.top
        else if (a.bottom > b.bottom) list.scrollTop += a.bottom - b.bottom
      }
    }
  }, [target, query])
  function update(next: string) {
    if (value === undefined) write(next)
    onChange?.(next)
  }
  function execute(item: AiCommandItem, approved = false) {
    if (locked || item.disabled || !onExecute) return
    highlight(item.id)
    if (item.confirm && !approved) {
      ask({ id: item.id, context, query, label: item.label })
      search.current?.focus()
      return
    }
    ask(undefined)
    search.current?.focus()
    onExecute(item.id, query.trim())
  }
  function submit() {
    if (!canSend) return
    ask(undefined)
    onSubmit?.(query.trim())
  }
  function cancel() {
    ask(undefined)
    search.current?.focus()
  }
  return (
    <section
      className={assistClass('ai-command', className)}
      style={style}
      aria-label={label}
      aria-busy={!!busy}
      data-disabled={disabled || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.nativeEvent.isComposing && (pending || query) && !locked) {
          e.preventDefault()
          e.stopPropagation()
          if (!pending) update('')
          cancel()
        }
      }}
    >
      <div className="yassist-title">
        <Command size={16} aria-hidden />
        <strong>{context || label}</strong>
        <span className="yassist-meta" role="status">
          {matches.length} 条指令
        </span>
      </div>
      <div className="yassist-search">
        {busy ? (
          <LoaderCircle size={16} aria-hidden className="yassist-spin" />
        ) : (
          <TextSearch size={17} aria-hidden />
        )}
        <input
          ref={search}
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          autoComplete="off"
          aria-expanded={true}
          aria-controls={popup}
          aria-activedescendant={target}
          aria-describedby={hint}
          placeholder={placeholder}
          value={query}
          disabled={locked}
          onChange={(e) => update(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || locked) return
            if (e.key === 'Enter') {
              e.preventDefault()
              if (pending) return
              if ((e.ctrlKey || e.metaKey) && onSubmit) submit()
              else if (current) execute(current)
              else if (!matches.length) submit()
            }
            if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && available.length) {
              e.preventDefault()
              ask(undefined)
              const step = e.key === 'ArrowDown' ? 1 : -1
              highlight(
                available[(available.indexOf(current) + step + available.length) % available.length].id,
              )
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="yassist-mini"
            disabled={locked}
            aria-label="清空指令"
            onClick={() => {
              update('')
              cancel()
            }}
          >
            <X size={15} />
          </button>
        )}
        {onSubmit && (
          <button
            type="button"
            className="yassist-mini yassist-submit"
            disabled={!canSend || !!pending}
            aria-label="发送自定义指令"
            onClick={submit}
          >
            <ArrowUp size={16} />
          </button>
        )}
      </div>
      <div id={popup} role="listbox" aria-label="可用指令" className="yassist-commands">
        {matches.map((item, i) => {
          const Icon = actionIcons[item.icon ?? 'sparkles']
          const blocked = !!item.disabled || locked || !onExecute
          return (
            <button
              role="option"
              aria-selected={item === selected}
              type="button"
              tabIndex={-1}
              disabled={blocked}
              aria-disabled={blocked}
              id={popup + '-' + i}
              key={item.id}
              className="yassist-command"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execute(item)}
            >
              <span className="yassist-mark">
                <Icon size={16} aria-hidden />
              </span>
              <span className="yassist-copy">
                <strong>{item.label}</strong>
                {item.description && <small>{item.description}</small>}
              </span>
              {item.group && <span className="yassist-group">{item.group}</span>}
              {item === selected && <CornerDownLeft className="yassist-return" aria-hidden size={15} />}
            </button>
          )
        })}
      </div>
      {!matches.length && (
        <span className="yassist-empty" role="status">
          {onSubmit ? '没有匹配项，按 Enter 发送自定义指令' : '未找到指令，请尝试其他关键词'}
        </span>
      )}
      {pending && (
        <div className="yassist-response" data-yuani-ai="confirm" role="group" aria-label="执行确认">
          <strong role="alert">确认执行「{pending.label}」？</strong>
          <div className="yassist-footer">
            <Button variant="secondary" onClick={cancel}>
              取消
            </Button>
            <Button onClick={() => execute(pending, true)}>确认执行</Button>
          </div>
        </div>
      )}
      <span id={hint} className="yassist-keyboard">
        {pending
          ? '按 Tab 移至确认操作，Esc 取消'
          : '↑ ↓ 选择 · Enter 执行 · Esc 清空' + (onSubmit ? ' · Ctrl / ⌘ + Enter 发送' : '')}
      </span>
    </section>
  )
}
