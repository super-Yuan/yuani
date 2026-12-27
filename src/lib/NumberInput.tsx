import { useYuaniLocale } from './localeContext.ts'
import { reducedMotion } from './motion.ts'
import {
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Minus, Plus } from 'lucide-react'

import { Select } from './Select.tsx'
import {
  exponentLabel,
  parseNumberDraft,
  scaledValue,
  type NumberInterval,
  type NumberUnit,
} from './numberModes.ts'

type SingleProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'id'
  | 'name'
  | 'form'
  | 'ref'
  | 'style'
  | 'className'
  | 'disabled'
  | 'readOnly'
  | 'required'
  | 'placeholder'
  | 'autoFocus'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  mode?: 'number' | 'currency' | 'percent' | 'scientific'
  currency?: string
  precision?: number
  value?: number | null
  defaultValue?: number | null
  min?: number
  max?: number
  step?: number
  suffix?: ReactNode
  onChange?: (value: number | null) => void
}

type RangeProps = Omit<SingleProps, 'mode' | 'value' | 'defaultValue' | 'onChange'> & {
  mode: 'range'
  format?: 'number' | 'currency' | 'percent'
  value?: NumberInterval
  defaultValue?: NumberInterval
  onChange?: (value: [number | null, number | null]) => void
}
type UnitProps = Omit<SingleProps, 'mode'> & {
  mode: 'unit'
  units: readonly NumberUnit[]
  unit?: string
  defaultUnit?: string
  onUnitChange?: (unit: string) => void
}
export type NumberInputProps = SingleProps | RangeProps | UnitProps

export function NumberInput(props: NumberInputProps) {
  if (props.mode === 'range') return <RangeNumber {...props} />
  if (props.mode === 'unit') return <UnitNumber {...props} />
  return <SingleNumber {...props} />
}

function places(n: number) {
  const [decimal, exponent = '0'] = String(n).split('e')
  return Math.max(0, (decimal.split('.')[1]?.length ?? 0) - Number(exponent))
}

function numberFormat(
  mode: NumberInputProps['mode'],
  currency: string,
  language: string,
  precision?: number,
) {
  if (mode === 'scientific' || (mode === 'number' && precision === undefined)) return
  const money =
    mode === 'currency'
      ? new Intl.NumberFormat(language, {
          style: 'currency',
          currency: /^[a-z]{3}$/i.test(currency) ? currency : 'CNY',
        })
      : undefined
  const digits =
    precision !== undefined && Number.isFinite(precision)
      ? Math.max(0, Math.min(12, Math.trunc(precision)))
      : (money?.resolvedOptions().maximumFractionDigits ?? 2)
  return {
    prefix: money?.formatToParts(0).find((part) => part.type === 'currency')?.value,
    step: Number('1e-' + digits),
    display: new Intl.NumberFormat(language, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: mode === 'currency',
    }),
  }
}

function SingleNumber({
  mode = 'number',
  currency,
  precision: fractionDigits,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  step,
  suffix = mode === 'percent' ? '%' : undefined,
  ref,
  name,
  form,
  readOnly,
  disabled,
  className,
  style,
  'aria-invalid': invalid,
  preservePrecision = false,
  ...inputProps
}: SingleProps & { preservePrecision?: boolean }) {
  const { t, name: language, currency: defaultCurrency } = useYuaniLocale()
  const input = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [draft, setDraft] = useState<string>()
  const [focused, focus] = useState(false)
  const format = useMemo(
    () => numberFormat(mode, currency ?? defaultCurrency, language, fractionDigits),
    [mode, currency, defaultCurrency, language, fractionDigits],
  )
  useImperativeHandle(ref, () => input.current!, [])

  const current = value === undefined ? local : value
  const low = Number.isFinite(min) ? min! : -Infinity
  const high = Number.isFinite(max) ? max! : Infinity
  const blocked = disabled || low > high
  const locked = blocked || readOnly
  const delta = step !== undefined && Number.isFinite(step) && step > 0 ? step : (format?.step ?? 1)
  const unit = format?.step ?? delta
  const base = Number.isFinite(low) ? low : 0
  const precision = Math.min(100, Math.max(places(base), places(unit)))
  const clamp = (n: number) => Math.min(high, Math.max(low, n))

  // Scale the operands before subtracting, e.g. (1.15 - 1) / 0.1 must be exactly 1.5.
  function stepIndex(n: number) {
    const scale = 10 ** Math.max(precision, places(n))
    const x = Math.round(n * scale)
    const origin = Math.round(base * scale)
    const increment = Math.round(unit * scale)
    if (increment > 0 && [x, origin, increment].every(Number.isSafeInteger)) return (x - origin) / increment
    return (n - base) / unit
  }

  function normalize(n: number) {
    if (mode === 'scientific' || preservePrecision || n <= low || n >= high) return clamp(n)
    const index = Math.round(stepIndex(n))
    return Number.isSafeInteger(index) ? clamp(Number((base + index * unit).toFixed(precision))) : n
  }

  const number = current === null || !Number.isFinite(current) ? null : normalize(current)
  const text = draft ?? String(number ?? '')
  const raw = text === '' ? null : Number(text)
  const bad = raw !== null && (!Number.isFinite(raw) || raw < low || raw > high)
  const shown = raw === null || !Number.isFinite(raw) ? number : normalize(raw)
  const formatted =
    shown === null
      ? undefined
      : mode === 'scientific'
        ? exponentLabel(shown, fractionDigits)
        : format?.display.format(shown)

  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      setDraft(undefined)
      setLocal(defaultValue)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  useLayoutEffect(() => {
    if (locked) setDraft(undefined)
  }, [locked])

  function send(next: number | null) {
    if (next === current) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  function edit(next: string) {
    // Keep partial decimals and signs editable without publishing an invalid number.
    let clean = next.normalize('NFKC').trim()
    if (format?.prefix) {
      clean = clean.replace(format.prefix.normalize('NFKC'), '').trim()
      if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(clean)) clean = clean.replaceAll(',', '')
    }
    if (mode === 'percent') clean = clean.replace(/%$/, '').trim()
    clean = clean.replace(',', '.')
    if (parseNumberDraft(clean, mode === 'scientific') === undefined) return
    setDraft(clean)
    const n = Number(clean)
    if (!clean) send(null)
    else if (Number.isFinite(n) && n >= low && n <= high && normalize(n) === n) send(n)
  }

  function commit() {
    if (draft === undefined || locked) return
    setDraft(undefined)
    send(shown)
  }

  function adjust(direction: number, target?: number) {
    if (locked) return
    // A maximum between two steps must step back to the previous stop without skipping it.
    const candidate =
      direction < 0 && shown === high && !format && mode !== 'scientific' && !preservePrecision
        ? base + (Math.ceil(stepIndex(high)) - 1) * delta
        : (shown ?? 0) + direction * delta
    const next = target ?? normalize(candidate)
    setDraft(undefined)
    if (!window.matchMedia?.('(pointer: coarse)').matches) input.current?.focus({ preventScroll: true })
    if (next === number || !Number.isFinite(next)) return
    if (!reducedMotion(input.current)) {
      input.current?.animate?.(
        [
          { opacity: 0.45, translate: '0 ' + (direction > 0 ? '3px' : '-3px') },
          { opacity: 1, translate: '0' },
        ],
        { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' },
      )
    }
    send(next)
  }

  function navigate(e: KeyboardEvent<HTMLInputElement>) {
    if (locked || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Enter') {
      commit()
      return
    }
    if (e.key === 'ArrowUp') adjust(1)
    else if (e.key === 'ArrowDown') adjust(-1)
    else if (e.key === 'Home' && Number.isFinite(low)) adjust(-1, low)
    else if (e.key === 'End' && Number.isFinite(high)) adjust(1, high)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  function button(direction: 1 | -1) {
    const increase = direction > 0
    const Icon = increase ? Plus : Minus
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={t(increase ? '增加{name}' : '减少{name}', {
          name: inputProps['aria-label'] ?? '',
        }).trim()}
        disabled={locked || (shown !== null && (increase ? shown >= high : shown <= low))}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => adjust(direction)}
      >
        <Icon size={15} aria-hidden />
      </button>
    )
  }

  return (
    <span
      className={['yuani-number', className].filter(Boolean).join(' ')}
      style={style}
      data-mode={mode === 'number' ? undefined : mode}
      data-disabled={blocked || undefined}
      data-readonly={readOnly || undefined}
    >
      {button(-1)}
      {format?.prefix && (
        <span className="yuani-number-prefix" aria-hidden>
          {format.prefix}
        </span>
      )}
      <input
        {...inputProps}
        ref={input}
        form={form}
        type="text"
        role="spinbutton"
        inputMode={mode === 'scientific' ? 'text' : 'decimal'}
        autoComplete="off"
        aria-valuenow={shown ?? undefined}
        aria-valuetext={
          formatted === undefined
            ? undefined
            : (format?.prefix ?? '') + formatted + (typeof suffix === 'string' ? suffix : '')
        }
        aria-valuemin={Number.isFinite(low) ? low : undefined}
        aria-valuemax={Number.isFinite(high) ? high : undefined}
        aria-invalid={invalid ?? bad}
        value={focused && !locked ? text : (formatted ?? text)}
        disabled={blocked}
        readOnly={readOnly}
        onChange={(e) => edit(e.currentTarget.value)}
        onFocus={() => focus(true)}
        onBlur={() => {
          focus(false)
          commit()
        }}
        onKeyDown={navigate}
      />
      {suffix != null && <span className="yuani-number-suffix">{suffix}</span>}
      {button(1)}
      {name && <input type="hidden" form={form} name={name} disabled={blocked} value={shown ?? ''} />}
    </span>
  )
}

function RangeNumber({
  mode,
  format = 'number',
  value,
  defaultValue,
  onChange,
  name,
  id,
  ref,
  min,
  max,
  style,
  className,
  autoFocus,
  'aria-label': labelProp,
  ...props
}: RangeProps) {
  const { t } = useYuaniLocale()
  const label = labelProp ?? t('数值')
  const [local, setLocal] = useState<NumberInterval>(defaultValue ?? [null, null])
  const [a, b] = value ?? local
  const group = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const owner = group.current?.querySelector('input')?.form
    const reset = () => setLocal(defaultValue ?? [null, null])
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, props.form])
  function change(pair: [number | null, number | null]) {
    if (value === undefined) setLocal(pair)
    onChange?.(pair)
  }
  return (
    <span
      ref={group}
      role="group"
      aria-label={label}
      className={['yuani-number-group', className].filter(Boolean).join(' ')}
      style={style}
      data-mode={mode}
    >
      <SingleNumber
        {...props}
        mode={format}
        id={id}
        ref={ref}
        autoFocus={autoFocus}
        name={name ? name + '[0]' : undefined}
        min={min}
        max={b == null ? max : Math.min(b, max ?? Infinity)}
        value={a}
        aria-label={t('{name}下限', { name: label })}
        onChange={(n) => change([n, b])}
      />
      <span className="yuani-number-between" aria-hidden>
        {t('至')}
      </span>
      <SingleNumber
        {...props}
        mode={format}
        name={name ? name + '[1]' : undefined}
        min={a == null ? min : Math.max(a, min ?? -Infinity)}
        max={max}
        value={b}
        aria-label={t('{name}上限', { name: label })}
        onChange={(n) => change([a, n])}
      />
    </span>
  )
}

function UnitNumber({
  mode,
  units,
  unit,
  defaultUnit,
  onUnitChange,
  value,
  defaultValue = null,
  onChange,
  name,
  min,
  max,
  step,
  style,
  className,
  ...props
}: UnitProps) {
  const { t } = useYuaniLocale()
  const [local, setLocal] = useState(defaultValue)
  const [selected, setSelected] = useState(defaultUnit)
  const choices = units.filter((item) => Number.isFinite(item.scale) && item.scale > 0)
  const choice = choices.find((item) => item.value === (unit ?? selected)) ?? choices[0]
  const scale = choice?.scale ?? 1
  const current = value === undefined ? local : value
  const low = Number.isFinite(min) ? min! : -Infinity
  const high = Number.isFinite(max) ? max! : Infinity
  const actual = current === null || !Number.isFinite(current) ? null : Math.max(low, Math.min(high, current))
  const blocked = props.disabled || !choice || low > high
  const group = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const owner = group.current?.querySelector('input')?.form
    function reset() {
      setLocal(defaultValue)
      setSelected(defaultUnit)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, defaultUnit, props.form])

  return (
    <span
      ref={group}
      role="group"
      aria-label={props['aria-label'] ?? t('数值及单位')}
      className={['yuani-number-group', className].filter(Boolean).join(' ')}
      style={style}
      data-mode={mode}
    >
      <SingleNumber
        {...props}
        preservePrecision={props.precision == null}
        disabled={blocked}
        min={min === undefined ? undefined : min / scale}
        max={max === undefined ? undefined : max / scale}
        step={step}
        value={scaledValue(actual, scale, true)}
        onChange={(n) => {
          const next = scaledValue(n, scale)
          if (value === undefined) setLocal(next)
          onChange?.(next)
        }}
      />
      <Select
        aria-label={t('{name}单位', { name: props['aria-label'] ?? t('数值') })}
        disabled={blocked || props.readOnly}
        value={choice?.value ?? ''}
        onChange={(event) => {
          const next = event.currentTarget.value
          if (unit === undefined) setSelected(next)
          onUnitChange?.(next)
        }}
      >
        {choices.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </Select>
      {name && <input type="hidden" form={props.form} name={name} disabled={blocked} value={actual ?? ''} />}
    </span>
  )
}
