import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { Delete } from 'lucide-react'
import { keyboardRules, type KeypadRules } from './numberKeys.ts'

export type NumberKeyboardProps = KeypadRules &
  Pick<
    ComponentPropsWithRef<'input'>,
    | 'id'
    | 'name'
    | 'form'
    | 'disabled'
    | 'required'
    | 'className'
    | 'aria-label'
    | 'aria-describedby'
    | 'aria-invalid'
  > & {
    label?: string
    unit?: string
    value?: string
    defaultValue?: string
    confirmLabel?: string
    onChange?: (text: string) => void
    onConfirm?: (text: string) => void
  }

export function NumberKeyboard({
  mode = 'integer',
  value,
  defaultValue = '',
  onChange,
  onConfirm,
  precision,
  allowNegative = false,
  min,
  max,
  maxLength,
  disabled,
  required,
  confirmLabel = '确认',
  label = mode === 'amount' ? '金额' : '输入数值',
  unit,
  name,
  form,
  id,
  className,
  'aria-label': ariaLabel,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: NumberKeyboardProps) {
  const uid = useId()
  const [local, update] = useState(defaultValue)
  const [warning, warn] = useState('')
  const [attempted, attempt] = useState(false)
  const display = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const repeated = useRef(false)
  const text = value ?? local
  const rules = keyboardRules({ mode, precision, allowNegative, min, max, maxLength })
  const issue = rules.check(text)
  const error =
    warning ||
    (attempted || (text !== '' && text !== '-' && text !== '.' && text !== '-.') ? issue : '')
  const fieldId = id ?? uid
  function stop() {
    window.clearTimeout(timer.current)
    timer.current = undefined
  }
  useLayoutEffect(() => {
    const field = display.current!
    const parent = field.form
    function reset() {
      stop()
      warn('')
      attempt(false)
      update(defaultValue)
    }
    parent?.addEventListener('reset', reset)
    window.addEventListener('blur', stop)
    return () => {
      stop()
      parent?.removeEventListener('reset', reset)
      window.removeEventListener('blur', stop)
    }
  }, [defaultValue, form, disabled])
  useLayoutEffect(() => {
    display.current?.setCustomValidity(text || required ? issue : '')
    if (!text || disabled) stop()
  }, [issue, text, required, disabled])
  function edit(raw: string) {
    if (disabled) return
    const next = raw.normalize('NFKC').replace(',', '.')
    const problem = rules.formatError(next)
    // A stricter mode may invalidate an existing draft. Allow deletion of
    // that draft, but never accept an invalid paste over a valid number.
    if (problem && !(rules.formatError(text) && next.length < text.length)) {
      warn(problem)
      if (display.current) display.current.value = text
      return
    }
    warn('')
    attempt(false)
    if (next === text) return
    if (value === undefined) update(next)
    onChange?.(next)
  }
  function press(key: string) {
    if (disabled) return
    if (key === 'clear') edit('')
    else if (key === 'back') edit(text.slice(0, -1))
    else if (key === '-') edit(text.startsWith('-') ? text.slice(1) : '-' + text)
    else if (key === '.') {
      if (!text.includes('.')) edit((!text || text === '-' ? text + '0' : text) + '.')
    } else edit(text + key)
  }
  function confirm() {
    if (disabled) return
    warn('')
    if (issue) {
      attempt(true)
      display.current?.focus()
      return
    }
    const result = rules.normalize(text)
    edit(result)
    onConfirm?.(result)
  }
  const remove = useRef(() => {})
  useLayoutEffect(() => {
    remove.current = () => press('back')
  })
  function hold() {
    stop()
    repeated.current = false
    function tick() {
      repeated.current = true
      remove.current()
      timer.current = window.setTimeout(tick, 82)
    }
    timer.current = window.setTimeout(tick, 420)
  }
  return (
    <div
      className={['yuani-numkeys', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label + '键盘'}
      data-mode={mode}
      data-disabled={disabled || undefined}
      onKeyDown={(event) => {
        if (disabled || event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey)
          return
        if (event.key === 'Enter' && event.target === display.current) {
          event.preventDefault()
          if (!event.repeat) confirm()
          return
        }
        if (event.key === 'Escape' && text) {
          event.preventDefault()
          event.stopPropagation()
          press('clear')
          return
        }
        if (event.target === display.current) return
        const key = event.key === 'Backspace' ? 'back' : event.key === 'Delete' ? 'clear' : event.key
        if (!/^[0-9.-]$/.test(key) && key !== 'back' && key !== 'clear') return
        event.preventDefault()
        press(key)
      }}
    >
      <div className="yuani-numkeys-top">
        <label htmlFor={fieldId}>{label}</label>
        <button type="button" onClick={() => press('clear')} disabled={disabled || !text}>
          清空
        </button>
      </div>
      <div className="yuani-numkeys-screen" data-error={!!error || undefined}>
        {mode === 'amount' && !unit && <span aria-hidden>¥</span>}
        <input
          ref={display}
          type="text"
          inputMode="none"
          autoComplete="off"
          id={fieldId}
          name={name}
          form={form}
          value={text}
          placeholder={mode === 'amount' ? '0.00' : '0'}
          required={required}
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          aria-invalid={!!error || invalid}
          aria-describedby={
            [describedBy, error && uid + '-message'].filter(Boolean).join(' ') || undefined
          }
          onInvalid={() => attempt(true)}
          onChange={(event) => edit(event.currentTarget.value)}
        />
        {unit && <span>{unit}</span>}
      </div>
      <div id={uid + '-message'} role="alert" className="yuani-numkeys-error">
        {error}
      </div>
      <div className="yuani-numkeys-grid">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((key) => (
          <button type="button" disabled={disabled} key={key} onClick={() => press(key)}>
            {key}
          </button>
        ))}
        <button
          type="button"
          className="yuani-numkeys-zero"
          disabled={disabled}
          onClick={() => press('0')}
        >
          0
        </button>
        {allowNegative && (
          <button type="button" aria-label="切换正负" disabled={disabled} onClick={() => press('-')}>
            <span aria-hidden>±</span>
          </button>
        )}
        {!!rules.digits && (
          <button type="button" aria-label="小数点" disabled={disabled} onClick={() => press('.')}>
            .
          </button>
        )}
        <button
          type="button"
          className="yuani-numkeys-del"
          disabled={disabled || !text}
          aria-label="退格"
          title="长按连续删除"
          onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0) {
              // Clearing a validation message can move the key mid-press.
              event.currentTarget.setPointerCapture(event.pointerId)
              hold()
            }
          }}
          onPointerCancel={stop}
          onPointerUp={stop}
          onLostPointerCapture={stop}
          onPointerLeave={stop}
          onContextMenu={(event) => event.preventDefault()}
          onClick={(event) => {
            if (!repeated.current || event.detail === 0) press('back')
            repeated.current = false
          }}
        >
          <Delete size={20} aria-hidden />
        </button>
        <button type="button" className="yuani-numkeys-confirm" disabled={disabled} onClick={confirm}>
          {confirmLabel}
        </button>
      </div>
    </div>
  )
}
