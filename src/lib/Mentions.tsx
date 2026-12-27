import {
  useCallback,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { ChoiceList, choices, stepChoice, type MultiSelectOption } from './MultiSelect.tsx'

export type MentionOption = MultiSelectOption
export type MentionsProps = Pick<
  ComponentPropsWithRef<'textarea'>,
  | 'id'
  | 'ref'
  | 'name'
  | 'form'
  | 'placeholder'
  | 'disabled'
  | 'required'
  | 'readOnly'
  | 'rows'
  | 'maxLength'
  | 'style'
  | 'className'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  options: readonly (string | MentionOption)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSelect?: (value: string, prefix: string) => void
  prefix?: string
}

function mentionAt(text: string, cursor: number, prefix: string) {
  if (!prefix || cursor < 0) return
  const head = text.slice(0, cursor)
  const start = head.lastIndexOf(prefix)
  if (start < 0) return
  // Avoid interpreting an email address as a mention.
  if (prefix === '@' && start > 0 && /[a-zA-Z0-9._%+\-]/.test(head[start - 1])) return
  const query = head.slice(start + prefix.length)
  if (/[\s,，。!！?？:：;；、（）()【】《》]/.test(query)) return
  return { start, query }
}

export function Mentions({
  options,
  value,
  defaultValue = '',
  onChange,
  onSelect,
  prefix = '@',
  ref,
  form,
  disabled,
  readOnly,
  style,
  className,
  maxLength,
  rows = 3,
  ...props
}: MentionsProps) {
  const uid = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const afterInsert = useRef<number | null>(null)
  const [local, setLocal] = useState(defaultValue)
  const [cursor, setCursor] = useState(-1)
  const [composing, compose] = useState(false)
  const [highlight, point] = useState<string>()
  const text = value ?? local
  const match = mentionAt(text, cursor, prefix)
  const open = !!match && !disabled && !readOnly && !composing
  const room =
    maxLength !== undefined && maxLength >= 0 && match
      ? maxLength - text.length + match.query.length
      : Infinity
  const suggestions = useMemo(
    () => choices(options, match?.query).map((o) => (o.value.length > room ? { ...o, disabled: true } : o)),
    [options, match?.query, room],
  )
  const active =
    suggestions.find((o) => !o.disabled && o.value === highlight) ?? suggestions.find((o) => !o.disabled)
  const close = useCallback(() => {
    setCursor(-1)
    point(undefined)
  }, [])
  useImperativeHandle(ref, () => input.current!, [])

  useLayoutEffect(() => {
    const parent = input.current!.form
    function reset() {
      setLocal(defaultValue)
      close()
      compose(false)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [form, defaultValue, close])
  useLayoutEffect(() => {
    if (readOnly || disabled) {
      close()
      compose(false)
    }
  }, [disabled, readOnly, close])
  useLayoutEffect(() => {
    const to = afterInsert.current
    if (to === null) return
    afterInsert.current = null
    input.current?.setSelectionRange(to, to)
  }, [text, open])

  function track(el: HTMLTextAreaElement) {
    const end = el.selectionEnd
    if (el.selectionStart !== end || el !== document.activeElement) close()
    else if (end !== cursor) {
      point(undefined)
      setCursor(end)
    }
  }
  function change(next: string) {
    if (value === undefined) setLocal(next)
    if (next !== text) onChange?.(next)
  }
  function choose(o: MentionOption) {
    if (!open || !match || o.disabled) return
    const head = text.slice(0, match.start) + prefix + o.value
    const tail = text.slice(cursor)
    const space = room > o.value.length && !/^\s/.test(tail) ? ' ' : ''
    afterInsert.current = head.length + (space || tail.startsWith(' ') ? 1 : 0)
    input.current?.focus({ preventScroll: true })
    close()
    change(head + space + tail)
    onSelect?.(o.value, prefix)
  }
  function move(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      !open ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey
    )
      return
    if (e.key === 'Escape') close()
    else if (e.key === 'Enter' && active) choose(active)
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && active)
      point(stepChoice(suggestions, active, e.key))
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span className={['yuani-select', 'yuani-mentions', className].filter(Boolean).join(' ')} style={style}>
      <textarea
        {...props}
        ref={input}
        form={form}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        readOnly={readOnly}
        className="yuani-input"
        value={text}
        autoComplete="off"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-controls={uid}
        aria-activedescendant={open && active ? uid + '-' + suggestions.indexOf(active) : undefined}
        onFocus={(e) => track(e.currentTarget)}
        onBlur={close}
        onClick={(e) => track(e.currentTarget)}
        onSelect={(e) => track(e.currentTarget)}
        onKeyDown={move}
        onCompositionStart={() => compose(true)}
        onCompositionEnd={(e) => {
          compose(false)
          track(e.currentTarget)
        }}
        onChange={(e) => {
          change(e.currentTarget.value)
          point(undefined)
          track(e.currentTarget)
        }}
      />
      <ChoiceList
        id={uid}
        open={open}
        trigger={input}
        rows={suggestions}
        active={active}
        point={point}
        choose={choose}
        close={close}
      />
    </span>
  )
}
