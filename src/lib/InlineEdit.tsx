import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from 'react'
import { Check, CircleAlert, LoaderCircle, Pencil, X } from 'lucide-react'

export type InlineEditProps = Pick<
  ComponentPropsWithoutRef<'span'>,
  'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onCancel?: () => void
  validate?: (value: string) => string | undefined
  save?: (value: string, signal: AbortSignal) => void | Promise<void>
  placeholder?: string
  required?: boolean
  disabled?: boolean
  multiline?: boolean
  rows?: number
  maxLength?: number
  name?: string
  form?: string
}

export function InlineEdit({
  value,
  defaultValue = '',
  onChange,
  onCancel,
  validate,
  save,
  placeholder = '点击填写',
  required,
  disabled,
  multiline,
  rows = 3,
  maxLength,
  name,
  form,
  className,
  'aria-label': label,
  'aria-labelledby': labelled,
  'aria-describedby': description,
  ...props
}: InlineEditProps) {
  const uid = useId()
  const root = useRef<HTMLSpanElement>(null)
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const request = useRef<AbortController | null>(null)
  const restore = useRef(false)
  const [local, setLocal] = useState(defaultValue)
  const [draft, edit] = useState<string | null>(null)
  const [error, report] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, announce] = useState('')
  const current = value ?? local
  const editing = draft !== null && !disabled
  const limit =
    maxLength !== undefined && Number.isFinite(maxLength)
      ? Math.max(0, Math.trunc(maxLength))
      : undefined
  const title = label || '内容'
  function stop() {
    request.current?.abort()
    request.current = null
    setBusy(false)
    edit(null)
    report('')
  }
  useLayoutEffect(() => {
    if (disabled) stop()
    return () => request.current?.abort()
  }, [disabled])
  useLayoutEffect(() => {
    const owner = form ? document.getElementById(form) : root.current?.closest('form')
    function reset() {
      stop()
      setLocal(defaultValue)
      announce('')
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useLayoutEffect(() => {
    if (editing) {
      field.current?.focus()
      field.current?.select()
    } else if (restore.current) {
      restore.current = false
      trigger.current?.focus({ preventScroll: true })
    }
  }, [editing, multiline])

  function cancel() {
    restore.current = true
    stop()
    announce('已取消编辑')
    onCancel?.()
  }
  function invalid(message: string) {
    report(message)
    if (root.current?.contains(document.activeElement)) field.current?.focus()
  }
  async function commit() {
    if (disabled || draft === null || request.current) return
    const problem =
      required && !draft.trim()
        ? '请填写' + title + '。'
        : limit !== undefined && draft.length > limit
          ? '最多可输入 ' + limit + ' 个字符。'
          : validate?.(draft)
    if (problem) {
      invalid(problem)
      return
    }
    if (save && current !== draft) {
      const controller = new AbortController()
      request.current = controller
      report('')
      setBusy(true)
      try {
        await save(draft, controller.signal)
      } catch (reason) {
        if (controller.signal.aborted) return
        request.current = null
        setBusy(false)
        invalid(reason instanceof Error && reason.message ? reason.message : '保存失败，请重试。')
        return
      }
      if (controller.signal.aborted) return
      request.current = null
      setBusy(false)
    }
    // Leave focus alone if the user moved elsewhere during an asynchronous save.
    restore.current = !!root.current?.contains(document.activeElement)
    edit(null)
    report('')
    if (current === draft) return
    if (value === undefined) setLocal(draft)
    announce('已保存' + title)
    onChange?.(draft)
  }
  function keys(e: KeyboardEvent<HTMLSpanElement>) {
    if (!editing || e.nativeEvent.isComposing || e.defaultPrevented) return
    const enter =
      e.key === 'Enter' && e.target === field.current && (!multiline || e.metaKey || e.ctrlKey)
    if (!enter && e.key !== 'Escape') return
    e.preventDefault()
    e.stopPropagation()
    if (enter) void commit()
    else cancel()
  }
  const inputProps = {
    ref: (node: HTMLInputElement | HTMLTextAreaElement | null) => {
      field.current = node
    },
    value: draft ?? '',
    readOnly: busy,
    maxLength: limit,
    placeholder,
    'aria-label': title,
    'aria-labelledby': labelled,
    'aria-required': required,
    'aria-invalid': !!error,
    'aria-describedby': [description, uid + '-hint', error ? uid + '-error' : null]
      .filter(Boolean)
      .join(' '),
    className: 'yuani-input',
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      edit(event.currentTarget.value)
      report('')
    },
  }
  return (
    <span
      {...props}
      ref={root}
      className={['yuani-inline-edit', className].filter(Boolean).join(' ')}
      data-editing={editing || undefined}
      data-multiline={multiline || undefined}
      onKeyDown={keys}
    >
      {editing ? (
        <span className="yuani-inline-box">
          <span className="yuani-inline-controls" aria-busy={busy}>
            {multiline ? (
              <textarea
                {...inputProps}
                rows={Number.isFinite(rows) ? Math.max(1, Math.trunc(rows)) : 3}
              />
            ) : (
              <input {...inputProps} type="text" />
            )}
            <span className="yuani-inline-actions">
              <button
                type="button"
                aria-label={'保存' + title}
                title="保存"
                aria-disabled={busy}
                onClick={() => void commit()}
              >
                {busy ? <LoaderCircle size={16} aria-hidden /> : <Check size={17} aria-hidden />}
              </button>
              <button type="button" aria-label={'取消编辑' + title} title="取消" onClick={cancel}>
                <X size={16} aria-hidden />
              </button>
            </span>
          </span>
          <span id={uid + '-hint'} className="yuani-inline-hint">
            <span>{multiline ? 'Ctrl / ⌘ + Enter 保存' : 'Enter 保存'} · Esc 取消</span>
            {limit !== undefined && (
              <span>
                {draft.length} / {limit}
              </span>
            )}
          </span>
          {error && (
            <span className="yuani-inline-error" id={uid + '-error'} role="alert">
              <CircleAlert size={14} aria-hidden />
              {error}
            </span>
          )}
        </span>
      ) : (
        <button
          type="button"
          className="yuani-inline-trigger"
          ref={trigger}
          disabled={disabled}
          aria-labelledby={[uid + '-action', labelled, uid + '-text'].filter(Boolean).join(' ')}
          aria-describedby={description}
          data-empty={!current || undefined}
          onClick={() => {
            edit(current)
            announce('')
          }}
        >
          <span id={uid + '-action'} className="yuani-inline-sr">
            编辑{labelled ? '' : label}
          </span>
          <span id={uid + '-text'}>{current || placeholder}</span>
          <Pencil size={14} aria-hidden />
        </button>
      )}
      {name && <input type="hidden" name={name} form={form} disabled={disabled} value={current} />}
      <span className="yuani-inline-sr" role="status">
        {busy ? '正在保存' : notice}
      </span>
    </span>
  )
}
