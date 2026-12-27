import { useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'

export type InputAffixes = { prefix?: ReactNode; suffix?: ReactNode }

export function AffixField({ prefix, suffix, children }: InputAffixes & { children: ReactNode }) {
  if (prefix == null && suffix == null) return <>{children}</>
  return (
    <span className="yuani-input yuani-affix-field" onClick={(e) => {
      if (!(e.target as Element).closest('button, a, input')) e.currentTarget.querySelector('input')?.focus()
    }}>
      {prefix != null && <span className="yuani-affix">{prefix}</span>}
      {children}
      {suffix != null && <span className="yuani-affix">{suffix}</span>}
    </span>
  )
}

export type MaskedInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'children' | 'prefix' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'maxLength' | 'minLength'
> & InputAffixes & {
  /** # digit, @ Latin letter, * alphanumeric. Other characters are separators. */
  mask?: string
  parser?: (text: string) => string
  formatter?: (raw: string) => string
  clearable?: boolean
  onClear?: () => void
  value?: string
  defaultValue?: string
  onChange?: (raw: string) => void
}

export function MaskedInput({
  mask = '',
  prefix,
  suffix,
  parser,
  formatter,
  clearable,
  onClear,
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
  const { t } = useYuaniLocale()
  const parts = mask.split(/[#@*]/)
  const tokens = mask.match(/[#@*]/g) ?? []
  const length = tokens.length
  function filter(s: string) {
    if (!length) return s
    let out = ''
    for (const char of s.normalize('NFKC')) {
      const token = tokens[out.length]
      const accept = token === '#' ? /\d/ : token === '@' ? /[a-z]/i : /[a-z0-9]/i
      if (accept.test(char)) out += char
      if (out.length === length) break
    }
    return out
  }
  function parse(s: string) {
    if (parser) return filter(parser(s))
    if (!length) return s
    let index = 0
    let out = ''
    for (const chunk of parts) {
      if (chunk && s.startsWith(chunk, index)) index += chunk.length
      if (index >= s.length) break
      out += s[index++]
    }
    return filter(out + s.slice(index))
  }
  function format(s: string) {
    if (formatter) return formatter(s)
    if (!length) return s
    return Array.from(s, (n, i) => parts[i] + n).join('') + (s.length === length ? parts[length] : '')
  }
  const raw = filter(value ?? local)
  const display = format(raw)

  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const owner = input.current!.form
    const reset = (e: Event) => queueMicrotask(() => {
      if (e.defaultPrevented || !input.current) return
      setLocal(defaultValue)
      input.current.value = format(filter(value ?? defaultValue))
    })
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue, value, mask, formatter])
  useLayoutEffect(() => {
    const at = caret.current
    if (at !== null) input.current?.setSelectionRange(at, at)
    caret.current = null
  })

  function edit(field: HTMLInputElement, operation: string) {
    if (disabled || readOnly) return
    const source = field.value
    let next = parse(source)
    let at = parse(source.slice(0, field.selectionStart ?? source.length)).length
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
    else field.value = display
    onChange?.(next)
  }

  const end = clearable && !readOnly && !disabled ? (
    <>
      {raw && <button type="button" className="yuani-mask-clear" aria-label={t('清空输入')}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          input.current?.focus({ preventScroll: true })
          if (value === undefined) setLocal('')
          onChange?.('')
          onClear?.()
        }}>
        <X size={14} aria-hidden />
      </button>}
      {suffix}
    </>
  ) : suffix
  return (
    <>
      <AffixField prefix={prefix} suffix={end}>
      <input
        inputMode={length && !/[@*]/.test(mask) ? 'numeric' : 'text'}
        pattern={length && !formatter ? '.{' + mask.length + '}' : undefined}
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
      </AffixField>
      {name && <input type="hidden" form={form} name={name} disabled={disabled} value={raw} />}
    </>
  )
}
