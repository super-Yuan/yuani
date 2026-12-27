import { useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'

export type PinInputProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'id'
  | 'name'
  | 'ref'
  | 'className'
  | 'style'
  | 'form'
  | 'disabled'
  | 'required'
  | 'readOnly'
  | 'autoComplete'
  | 'autoFocus'
  | 'onBlur'
  | 'onFocus'
  | 'onKeyDown'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  length?: number
  mask?: boolean
  value?: string
  defaultValue?: string
  onChange?: (digits: string) => void
  onComplete?: (digits: string) => void
}

function digits(text: string) {
  return text.normalize('NFKC').replace(/[^0-9]/g, '')
}

export function PinInput({
  length = 6,
  mask = false,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  disabled,
  readOnly,
  ref,
  form,
  className,
  style,
  onFocus,
  onKeyDown,
  autoComplete = 'one-time-code',
  ...props
}: PinInputProps) {
  const size = Number.isFinite(length) ? Math.min(8, Math.max(1, Math.floor(length))) : 6
  const input = useRef<HTMLInputElement>(null)
  const [local, update] = useState(defaultValue)
  const text = digits(value ?? local).slice(0, size)
  const [selection, mark] = useState([0, 0])
  const [start, end] = selection
  const cursor = useRef<number | null>(null)
  const [draft, compose] = useState<string>()
  const locked = disabled || readOnly
  useImperativeHandle(ref, () => input.current!, [])

  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      update(defaultValue)
      compose(undefined)
      mark([0, 0])
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useLayoutEffect(() => {
    const next = cursor.current
    if (next === null) return
    cursor.current = null
    if (input.current === document.activeElement) input.current?.setSelectionRange(next, next)
  })

  function track(field: HTMLInputElement) {
    mark([field.selectionStart ?? 0, field.selectionEnd ?? 0])
  }
  function commit(next: string, position: number) {
    const final = digits(next).slice(0, size)
    const at = Math.min(final.length, digits(next.slice(0, position)).length)
    cursor.current = at
    mark([at, at])
    if (final === text) return
    if (value === undefined) update(final)
    onChange?.(final)
    if (final.length === size) onComplete?.(final)
  }

  // One native field retains platform editing, autofill and a single accessible value.
  return (
    <span
      className={['yuani-pin', className].filter(Boolean).join(' ')}
      style={style}
      data-disabled={disabled || undefined}
      data-complete={text.length === size || undefined}
      dir="ltr"
    >
      <input
        {...props}
        type={mask ? 'password' : 'text'}
        inputMode="numeric"
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        pattern={'[0-9]{' + size + '}'}
        ref={input}
        form={form}
        value={draft ?? text}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(e) => {
          if (locked) return
          const field = e.currentTarget
          if (draft !== undefined) compose(field.value)
          else commit(field.value, field.selectionEnd ?? field.value.length)
        }}
        onCompositionStart={() => compose(text)}
        onCompositionEnd={(e) => {
          compose(undefined)
          commit(e.currentTarget.value, e.currentTarget.selectionEnd ?? e.currentTarget.value.length)
        }}
        onPaste={(e) => {
          if (locked) return
          e.preventDefault()
          const insert = digits(e.clipboardData.getData('text'))
          if (!insert) return
          if (insert.length >= size) commit(insert, size)
          else {
            const from = e.currentTarget.selectionStart ?? 0
            const to = e.currentTarget.selectionEnd ?? from
            commit(text.slice(0, from) + insert + text.slice(to), from + insert.length)
          }
        }}
        onFocus={(e) => {
          track(e.currentTarget)
          onFocus?.(e)
        }}
        onSelect={(e) => track(e.currentTarget)}
        onClick={(e) => {
          if (e.detail === 0 || e.shiftKey || draft !== undefined) return
          const field = e.currentTarget
          if (e.detail > 1) field.select()
          else {
            const rect = field.getBoundingClientRect()
            const index = Math.max(
              0,
              Math.min(text.length, size - 1, Math.floor(((e.clientX - rect.left) * size) / rect.width)),
            )
            field.setSelectionRange(index, Math.min(text.length, index + 1))
          }
          track(field)
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing || locked)
            return
          const field = e.currentTarget
          const at = field.selectionStart
          if (
            at !== null &&
            at === field.selectionEnd &&
            text.length === size &&
            at < size &&
            /^\d$/.test(e.key)
          )
            field.setSelectionRange(at, at + 1)
        }}
      />
      {Array.from({ length: size }, (_, i) => {
        const digit = text[i]
        return (
          <span
            aria-hidden
            key={i}
            className="yuani-pin-cell"
            data-filled={!!digit || undefined}
            data-cursor={i === Math.min(start, size - 1) || undefined}
            data-selected={(i >= start && i < end) || undefined}
          >
            {digit && <span key={digit}>{mask ? '•' : digit}</span>}
          </span>
        )
      })}
    </span>
  )
}
