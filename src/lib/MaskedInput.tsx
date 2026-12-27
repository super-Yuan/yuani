import { useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'

export type MaskedInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'maxLength' | 'minLength'
> & {
  /** Each # accepts one digit. Keep separators out of the submitted value. */
  mask: string
  value?: string
  defaultValue?: string
  onChange?: (digits: string) => void
}

export function MaskedInput({
  mask,
  ref,
  name,
  form,
  className,
  value,
  defaultValue = '',
  onChange,
  disabled,
  readOnly,
  ...props
}: MaskedInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const caret = useRef<number | null>(null)
  const parts = mask.split('#')
  const length = parts.length - 1
  const digits = (s: string) =>
    s
      .normalize('NFKC')
      .replace(/\D/g, '')
      .slice(0, length || undefined)
  function format(s: string) {
    if (!length) return s
    return Array.from(s, (n, i) => parts[i] + n).join('') + (s.length === length ? parts[length] : '')
  }
  const raw = digits(value ?? local)
  const display = format(raw)

  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const owner = input.current!.form
    const reset = () => setLocal(defaultValue)
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useLayoutEffect(() => {
    const at = caret.current
    if (at !== null) input.current?.setSelectionRange(at, at)
    caret.current = null
  })

  function edit(field: HTMLInputElement, operation: string) {
    if (disabled || readOnly) return
    const source = field.value
    const start = length && source.startsWith(parts[0]) ? parts[0].length : 0
    let next = digits(source.slice(start))
    let at = digits(source.slice(start, field.selectionStart ?? source.length)).length
    // Backspace/Delete beside a separator must delete a digit, not get stuck.
    if (next === raw && source.length < display.length && operation?.startsWith('delete')) {
      if (operation.endsWith('Backward')) at = Math.max(0, at - 1)
      next = raw.slice(0, at) + raw.slice(at + 1)
    }
    const position = format(next.slice(0, at)).length
    if (next === raw) {
      field.value = display
      field.setSelectionRange(position, position)
      return
    }
    caret.current = position
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  return (
    <>
      <input
        inputMode="numeric"
        pattern={length ? '.{' + mask.length + '}' : undefined}
        {...props}
        className={['yuani-input', 'yuani-mask', className].filter(Boolean).join(' ')}
        type="text"
        ref={input}
        form={form}
        value={display}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(e) => edit(e.currentTarget, (e.nativeEvent as InputEvent).inputType)}
      />
      {name && <input type="hidden" form={form} name={name} disabled={disabled} value={raw} />}
    </>
  )
}
