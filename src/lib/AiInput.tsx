import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  AtSign,
  Mic,
  Paperclip,
  Slash,
  X,
  ArrowUp,
  ArrowUpRight,
  Check,
  Sparkles,
  Square,
  TextSearch,
  ChartNoAxesColumn,
  PenLine,
} from 'lucide-react'
import { Textarea } from './Textarea.tsx'
import { readSenderDraft, saveSenderDraft, shiftMentions, type SenderMention } from './senderDraft.ts'
export type { SenderMention } from './senderDraft.ts'

export type PromptItem = {
  id: string
  label: string
  description?: string
  disabled?: boolean
  icon?: 'sparkles' | 'search' | 'chart' | 'write'
}
export type PromptsProps = {
  items: readonly PromptItem[]
  mode?: 'chips' | 'cards'
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
const icons = { sparkles: Sparkles, search: TextSearch, chart: ChartNoAxesColumn, write: PenLine }

export function Prompts({
  items,
  mode = 'chips',
  selectedId,
  defaultSelectedId,
  onSelect,
  disabled,
  className,
  style,
  'aria-label': label = '提示词',
}: PromptsProps) {
  const [current, select] = useState(defaultSelectedId)
  return (
    <div
      className={['yuani-prompts', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      data-mode={mode}
    >
      {items.map((item) => {
        const active = (selectedId ?? current) === item.id
        const Icon = icons[item.icon ?? 'sparkles']
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            data-yuani-ai={active ? 'link' : undefined}
            disabled={disabled || item.disabled}
            title={mode === 'chips' ? item.description : undefined}
            onClick={() => {
              if (selectedId === undefined) select(item.id)
              onSelect?.(item.id)
            }}
          >
            <span className="yuani-prompt-symbol" aria-hidden>
              {active ? <Check key="ok" size={16} /> : <Icon key="symbol" size={16} />}
            </span>
            <span className="yuani-prompt-copy">
              <span>{item.label}</span>
              {mode === 'cards' && item.description && <small>{item.description}</small>}
            </span>
            {mode === 'cards' && <ArrowUpRight aria-hidden size={16} />}
          </button>
        )
      })}
    </div>
  )
}

type Dictation = {
  lang: string
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
  onerror: (event: { error: string }) => void
  onend: () => void
  start: () => void
  stop: () => void
  abort: () => void
}
export type SenderRequest = {
  mentions: readonly SenderMention[]
  signal: AbortSignal
  setUploadProgress: (file: File, percent: number) => void
}
export type SenderProps = {
  voice?: boolean
  voiceLang?: string
  attachments?: boolean
  files?: readonly File[]
  onFilesChange?: (files: File[]) => void
  mentions?: readonly PromptItem[]
  commands?: readonly (PromptItem & { text?: string })[]
  onCommand?: (id: string) => void
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onChange?: (value: string) => void
  /** Return false, throw or reject to keep the draft. Legacy handlers may return any other value. */
  onSend?: (value: string, files: File[], request: SenderRequest) => unknown
  onSendError?: (error: unknown) => void
  draftKey?: string
  busy?: boolean
  onStop?: () => void
  placeholder?: string
  maxLength?: number
  disabled?: boolean
  sendLabel?: string
  stopLabel?: string
  busyCaption?: string
  caption?: string
  inputRef?: { current: HTMLTextAreaElement | null }
  allowEmpty?: boolean
  clearOnSend?: boolean
  submitKey?: 'enter' | 'mod-enter'
  rows?: number
  maxRows?: number
  suggestions?: readonly (PromptItem & { text: string })[]
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export function Sender({
  voice,
  voiceLang = 'zh-CN',
  attachments,
  files,
  onFilesChange,
  mentions,
  commands,
  onCommand,
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  onSend,
  onSendError,
  draftKey,
  busy: externalBusy = false,
  onStop,
  disabled = false,
  placeholder = '输入你的问题…',
  maxLength = 2000,
  sendLabel = '发送',
  allowEmpty = false,
  clearOnSend = true,
  submitKey = 'enter',
  rows = 2,
  maxRows = 7,
  suggestions,
  className,
  style,
  stopLabel = '停止',
  busyCaption,
  caption,
  inputRef,
  'aria-label': label = '输入消息',
}: SenderProps) {
  const [local, edit] = useState(defaultValue)
  const text = value ?? local
  const [sending, pending] = useState(false)
  const [progress, report] = useState<Map<File, number>>(() => new Map())
  const busy = externalBusy || sending
  const request = useRef<AbortController | null>(null)
  const refs = useRef<{ text: string; refs: readonly SenderMention[] }>({ text, refs: [] })
  const storage = value === undefined ? draftKey : undefined
  const previousKey = useRef(draftKey)
  const restoring = useRef(false)
  const fallback = useRef<HTMLTextAreaElement>(null)
  const input = inputRef ?? fallback
  const composing = useRef(false)
  const hint = useId()
  const limit = Number.isFinite(maxLength) && maxLength >= 0 ? Math.floor(maxLength) : 2000
  const over = text.length > limit
  const picker = useRef<HTMLInputElement>(null)
  const [localFiles, storeFiles] = useState<File[]>([])
  const attached = attachments ? (files ?? localFiles) : []
  const [listening, listen] = useState(false)
  const recognizer = useRef<Dictation | null>(null)
  const [notice, show] = useState('')
  const [caret, locate] = useState<number>()
  const [cursor, navigate] = useState(0)
  const menuId = useId()
  const left = caret === undefined ? '' : text.slice(0, caret)
  const token = left.match(/(?:^|\s|[，。！？])([@/])([^\s@/]*)$/)
  const prefix = token?.[1]
  const word = token?.[2]?.toLowerCase() ?? ''
  const options =
    (prefix === '@' ? mentions : prefix === '/' ? commands : undefined)?.filter(
      (item) =>
        !item.disabled && (item.label.toLowerCase().includes(word) || item.id.toLowerCase().includes(word)),
    ) ?? []
  const highlighted = Math.min(cursor, options.length - 1)
  const locked = disabled || busy || listening
  const open = !locked && highlighted >= 0
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (open) menu.current?.children[highlighted]?.scrollIntoView({ block: 'nearest' })
  }, [open, highlighted])
  const ready = !locked && !over && (allowEmpty || !!text.trim() || attached.length > 0)
  const fresh = useRef({ text, write, attached })
  useLayoutEffect(() => {
    const changed = previousKey.current !== draftKey
    previousKey.current = draftKey
    if (changed) {
      pending(false)
      report(new Map())
      storeFiles([])
      stopSpeech()
      listen(false)
      show('')
      locate(undefined)
    }
    const draft = storage ? readSenderDraft(storage) : undefined
    if (changed || draft) {
      const next = draft?.text ?? value ?? defaultValue
      restoring.current = next !== text
      edit(next)
      refs.current = { text: next, refs: draft?.refs ?? [] }
    }
    return () => {
      const job = request.current
      request.current = null
      job?.abort()
    }
  }, [draftKey, storage])
  useLayoutEffect(() => {
    fresh.current = { text, write, attached }
    if (!restoring.current && refs.current.text !== text)
      refs.current = { text, refs: shiftMentions(refs.current.text, text, refs.current.refs) }
    restoring.current = false
  })
  function updateFiles(next: File[]) {
    if (files === undefined) storeFiles(next)
    onFilesChange?.(next)
  }
  function addFiles(incoming: File[]) {
    if (locked || !attachments || !incoming.length) return
    updateFiles([...attached, ...incoming])
    show('')
  }
  function insert(piece: string, start: number, end: number, mention?: PromptItem) {
    const next = text.slice(0, start) + piece + text.slice(end)
    if (next.length > limit) {
      show('内容超出字数限制，请缩短后重试。')
      return
    }
    const pos = start + piece.length
    write(next, pos, mention && { id: mention.id, label: mention.label, start, end: pos - 1 })
    locate(pos)
    navigate(0)
    show('')
    input.current?.focus()
    requestAnimationFrame(() => input.current?.setSelectionRange(pos, pos))
  }
  function trigger(key: string) {
    const node = input.current
    if (!node || locked) return
    const before = text.slice(0, node.selectionStart)
    insert((before && !/\s$/.test(before) ? ' ' : '') + key, node.selectionStart, node.selectionEnd)
  }
  function apply(item: PromptItem & { text?: string }) {
    if (!token || caret === undefined || locked) return
    const piece = prefix === '@' ? '@' + item.label : (item.text ?? '/' + item.label)
    const from = caret - token[1].length - token[2].length
    insert(piece + ' ', from, caret, prefix === '@' ? item : undefined)
    if (prefix === '/' && text.length + piece.length + 1 - (caret - from) <= limit) onCommand?.(item.id)
  }
  function stopSpeech() {
    const live = recognizer.current
    recognizer.current = null
    live?.abort()
  }
  useLayoutEffect(() => {
    if (!voice || disabled || busy) {
      stopSpeech()
      listen(false)
    }
    return stopSpeech
  }, [disabled, busy, voice])
  function speak() {
    if (disabled || busy || !voice) return
    if (recognizer.current) {
      recognizer.current.stop()
      return
    }
    const browser = window as unknown as {
      SpeechRecognition?: new () => Dictation
      webkitSpeechRecognition?: new () => Dictation
    }
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Speech) {
      show('此浏览器不支持语音识别，请使用键盘输入。')
      input.current?.focus()
      return
    }
    try {
      const live = new Speech()
      const start = input.current?.selectionStart ?? text.length
      const end = input.current?.selectionEnd ?? start
      recognizer.current = live
      live.lang = voiceLang
      live.onresult = (event) => {
        if (recognizer.current !== live) return
        const spoken = event.results[0]?.[0]?.transcript?.trim()
        if (!spoken) {
          show('未听清，请重试。')
          return
        }
        if (fresh.current.text !== text) {
          show('草稿已变化，请重新录入。')
          return
        }
        const next = text.slice(0, start) + spoken + text.slice(end)
        if (next.length > limit) {
          show('语音内容超出字数限制，请缩短后重试。')
          return
        }
        fresh.current.write(next)
      }
      live.onerror = (event) => {
        if (recognizer.current !== live) return
        show(
          event.error === 'not-allowed'
            ? '麦克风未授权，请使用键盘输入。'
            : '语音识别未完成，可重试或使用键盘输入。',
        )
        recognizer.current = null
        listen(false)
      }
      live.onend = () => {
        if (recognizer.current !== live) return
        recognizer.current = null
        listen(false)
        input.current?.focus()
      }
      show('')
      locate(undefined)
      live.start()
      listen(true)
    } catch {
      stopSpeech()
      listen(false)
      show('语音服务不可用，请使用键盘输入。')
    }
  }
  const shortcut = submitKey === 'mod-enter' ? 'Ctrl / ⌘ + Enter 发送' : 'Shift + Enter 换行'
  useLayoutEffect(() => {
    const form = input.current?.form
    const reset = () => {
      cancel()
      refs.current = { text: defaultValue, refs: [] }
      if (storage) saveSenderDraft(storage, '', [])
      edit(defaultValue)
      storeFiles([])
      stopSpeech()
      listen(false)
      show('')
      locate(undefined)
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [defaultValue, input, storage])
  function write(next: string, caret?: number, mention?: SenderMention) {
    const remaining = shiftMentions(refs.current.text, next, refs.current.refs, caret)
    const list = mention
      ? [...remaining.filter((ref) => ref.end <= mention.start || ref.start >= mention.end), mention]
          .sort((a, b) => a.start - b.start)
      : remaining
    refs.current = { text: next, refs: list }
    if (storage) saveSenderDraft(storage, next, list)
    if (value === undefined) edit(next)
    onValueChange?.(next)
    onChange?.(next)
  }
  function cancel() {
    const job = request.current
    request.current = null
    job?.abort()
    pending(false)
    report(new Map())
  }
  function stop() {
    if (request.current) cancel()
    onStop?.()
    input.current?.focus()
  }
  async function send() {
    if (!ready || composing.current || !onSend || request.current) return
    const job = new AbortController()
    request.current = job
    const offset = text.length - text.trimStart().length
    const snapshot = [...attached]
    const selected = refs.current.refs.map((ref) => ({
      ...ref, start: ref.start - offset, end: ref.end - offset,
    }))
    show('')
    locate(undefined)
    input.current?.focus()
    try {
      const result = onSend(text.trim(), [...snapshot], {
        mentions: selected,
        signal: job.signal,
        setUploadProgress(file, percent) {
          if (request.current !== job || !snapshot.includes(file) || !Number.isFinite(percent)) return
          report((previous) => new Map(previous).set(file, Math.max(0, Math.min(100, Math.round(percent)))))
        },
      })
      let accepted = result
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        pending(true)
        accepted = await result
      }
      if (request.current !== job) return
      if (accepted === false) throw new Error('发送失败，请重试。')
      if (clearOnSend && fresh.current.text === text && snapshot.length === fresh.current.attached.length &&
          snapshot.every((file, index) => file === fresh.current.attached[index])) {
        write('')
        if (snapshot.length) updateFiles([])
      }
    } catch (error) {
      if (request.current !== job) return
      show('发送失败，草稿已保留。请重新发送。')
      onSendError?.(error)
    } finally {
      if (request.current === job) {
        request.current = null
        pending(false)
        report(new Map())
      }
    }
  }
  return (
    <div
      className={['yuani-sender', className].filter(Boolean).join(' ')}
      style={style}
      data-busy={busy ? 'yes' : undefined}
      data-disabled={disabled ? 'yes' : undefined}
      data-over={over ? 'yes' : undefined}
    >
      {suggestions && suggestions.length > 0 && (
        <Prompts
          items={suggestions}
          aria-label="填入建议"
          disabled={locked}
          selectedId={suggestions.find((item) => item.text === text)?.id ?? ''}
          onSelect={(id) => {
            const item = suggestions.find((entry) => entry.id === id)
            if (item) write(item.text)
            input.current?.focus()
          }}
        />
      )}
      <Textarea
        ref={input}
        autoSize
        rows={rows}
        maxRows={maxRows}
        maxLength={limit}
        placeholder={placeholder}
        value={text}
        onChange={(next) => {
          write(next, input.current?.selectionStart)
          locate(input.current?.selectionStart)
          navigate(0)
          show('')
        }}
        onClick={(event) => locate(event.currentTarget.selectionStart)}
        onPaste={(event) => {
          if (!attachments || locked) return
          const images = Array.from(event.clipboardData.files).filter((file) =>
            file.type.startsWith('image/'),
          )
          if (images.length) {
            event.preventDefault()
            addFiles(images)
          }
        }}
        aria-autocomplete={mentions || commands ? 'list' : undefined}
        aria-controls={open ? menuId : undefined}
        aria-activedescendant={open ? menuId + '-' + highlighted : undefined}
        disabled={disabled}
        readOnly={busy || listening}
        aria-label={label}
        aria-describedby={hint}
        aria-invalid={over || undefined}
        onCompositionStart={() => {
          composing.current = true
        }}
        onCompositionEnd={() => {
          composing.current = false
        }}
        onBlur={(e) => {
          composing.current = false
          if (!menu.current?.contains(e.relatedTarget as Node | null)) locate(undefined)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || composing.current || event.keyCode === 229) return
          if (open) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              navigate((highlighted + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
              return
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              locate(undefined)
              return
            }
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              if (!event.repeat) apply(options[highlighted])
              return
            }
          }
          if (busy && (sending || onStop) && event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            if (!event.repeat) stop()
            return
          }
          if (event.key !== 'Enter' || event.shiftKey || event.altKey) return
          if (submitKey === 'mod-enter' && !event.metaKey && !event.ctrlKey) return
          event.preventDefault()
          if (!event.repeat) send()
        }}
      />
      {attached.length > 0 && (
        <div className="yain-tools yain-files" role="group" aria-label="已选附件">
          {attached.map((file, i) => (
            <button
              type="button"
              key={i}
              aria-label={'移除 ' + file.name}
              data-uploading={progress.has(file) || undefined}
              disabled={locked}
              onClick={() => updateFiles(attached.filter((_, n) => n !== i))}
            >
              <Paperclip size={14} aria-hidden />
              <span>
                {file.name || '截图'} · {Math.ceil(file.size / 1024)} KB
              </span>
              {progress.has(file) ? (
                <span role="progressbar" aria-label={file.name} aria-valuenow={progress.get(file)}>
                  {progress.get(file)}%
                  <i style={{ width: progress.get(file) + '%' }} />
                </span>
              ) : <X size={13} aria-hidden />}
            </button>
          ))}
        </div>
      )}
      {open && (
        <div
          ref={menu}
          className="yain-menu"
          role="listbox"
          id={menuId}
          aria-label={prefix === '@' ? '选择引用' : '选择命令'}
        >
          {options.map((item, i) => (
            <button
              type="button"
              tabIndex={-1}
              id={menuId + '-' + i}
              role="option"
              key={item.id}
              aria-selected={highlighted === i}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => apply(item)}
            >
              <b>
                {prefix}
                {item.label}
              </b>
              {item.description && <small>{item.description}</small>}
            </button>
          ))}
        </div>
      )}
      {(attachments || voice || !!mentions?.length || !!commands?.length) && (
        <div role="group" aria-label="扩展输入" className="yain-tools">
          {attachments && (
            <>
              <input
                type="file"
                hidden
                multiple
                aria-label="选择附件"
                disabled={locked}
                ref={picker}
                onChange={(e) => {
                  addFiles(Array.from(e.currentTarget.files ?? []))
                  e.currentTarget.value = ''
                }}
              />
              <button type="button" disabled={locked} onClick={() => picker.current?.click()}>
                <Paperclip size={15} aria-hidden />
                附件
              </button>
            </>
          )}
          {!!mentions?.length && (
            <button type="button" disabled={locked} onClick={() => trigger('@')}>
              <AtSign size={15} aria-hidden />
              引用
            </button>
          )}
          {!!commands?.length && (
            <button type="button" disabled={locked} onClick={() => trigger('/')}>
              <Slash size={15} aria-hidden />
              命令
            </button>
          )}
          {voice && (
            <button
              type="button"
              aria-pressed={listening}
              disabled={disabled || busy}
              onClick={speak}
              title="浏览器语音服务可能在线处理音频"
            >
              {listening ? <Square size={13} aria-hidden /> : <Mic size={15} aria-hidden />}
              {listening ? '结束录音' : '语音输入'}
            </button>
          )}
        </div>
      )}
      {notice && (
        <small className="yain-notice" role="status">
          {notice}
        </small>
      )}
      <div className="yuani-sender-bar">
        <span
          id={hint}
          className="yuani-sender-hint"
          role="status"
          data-caption={caption ? 'yes' : undefined}
        >
          {busy && busyCaption == null && <i aria-hidden />}
          {busy ? (busyCaption ?? (sending ? '发送中' : '生成中')) : over ? '请缩短内容' : (caption ?? shortcut)}
        </span>
        <span className="yuani-sender-count">
          {text.length} / {limit}
        </span>
        <button
          type="button"
          className="yuani-sender-action"
          disabled={busy ? disabled || (!sending && !onStop) : !ready}
          onClick={busy ? stop : send}
        >
          {busy ? (
            <Square key="stop" size={12} fill="currentColor" aria-hidden />
          ) : (
            <ArrowUp key="send" size={16} aria-hidden />
          )}
          {busy ? stopLabel : sendLabel}
        </button>
      </div>
    </div>
  )
}
