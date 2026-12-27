import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'
import { Checkbox } from './Elements.tsx'
import { useYuaniLocale } from './localeContext.ts'
import { choices, type MultiSelectOption } from './MultiSelect.tsx'

export type CheckboxGroupOption = MultiSelectOption
export type CheckboxGroupProps = Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'role' | 'onChange' | 'defaultValue'
> & {
  options: readonly (string | CheckboxGroupOption)[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  minCount?: number
  maxCount?: number
  required?: boolean
  readOnly?: boolean
  size?: 'small' | 'medium' | 'large'
  checkAll?: boolean
  direction?: 'horizontal' | 'vertical'
  disabled?: boolean
  name?: string
  form?: string
}

export function CheckboxGroup({
  options,
  value,
  defaultValue = [],
  onChange,
  minCount = 0,
  maxCount,
  required,
  readOnly,
  color,
  size,
  checkAll = false,
  direction = 'horizontal',
  disabled = false,
  name,
  form,
  ref,
  className,
  ...props
}: CheckboxGroupProps) {
  const uid = useId()
  const group = useRef<HTMLDivElement>(null)
  const { t } = useYuaniLocale()
  useImperativeHandle(ref, () => group.current!, [])
  const [local, update] = useState(defaultValue)
  const [validated, setValidated] = useState(false)
  const rows = choices(options)
  const selected = new Set(value ?? local)
  const active = rows.filter((item) => selected.has(item.value))
  const available = rows.filter((item) => !item.disabled)
  const fixed = active.filter((item) => item.disabled)
  const count = active.length - fixed.length
  const maximum =
    maxCount !== undefined && Number.isFinite(maxCount) ? Math.max(0, Math.floor(maxCount)) : Infinity
  const full = active.length >= maximum
  const minimum = Math.max(required ? 1 : 0, Number.isFinite(minCount) ? Math.floor(minCount) : 0)
  const invalid = active.length < minimum || active.length > maximum
  const all = available.length > 0 && count === available.length
  const mixed = !all && count > 0
  const overLimit = available.length + fixed.length > maximum

  useLayoutEffect(() => {
    // Attach one group-level validation error to a focusable choice, not
    // required to every checkbox (which would force selection of all items).
    const node = group.current?.querySelector<HTMLInputElement>('.yuani-check-item input[type="checkbox"]:enabled')
    if (!node || disabled || readOnly || !invalid) return
    node.setCustomValidity(active.length < minimum
      ? t('请至少选择 {count} 项。', { count: minimum })
      : t('请最多选择 {count} 项。', { count: maximum }))
    return () => node.setCustomValidity('')
  }, [minimum, maximum, active.length, invalid, options, disabled, readOnly, t])
  useLayoutEffect(() => {
    const owner = group.current?.querySelector('input')?.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !group.current) return
        setValidated(false)
        if (value === undefined) update(defaultValue)
      })
    }
    // The form's onReset may rerender and replace this listener before bubbling.
    owner?.addEventListener('reset', reset, true)
    return () => owner?.removeEventListener('reset', reset, true)
  }, [form, defaultValue, value, rows.length])

  function commit(next: Set<string>) {
    const values = rows.filter((item) => next.has(item.value)).map((item) => item.value)
    if (value === undefined) update(values)
    onChange?.(values)
  }
  return (
    <div
      {...props}
      ref={group}
      role="group"
      aria-disabled={disabled || undefined}
      aria-invalid={props['aria-invalid'] ?? (validated && invalid && !readOnly && !disabled || undefined)}
      className={['yuani-check-group', className].filter(Boolean).join(' ')}
      data-direction={direction}
      data-readonly={readOnly || undefined}
    >
      {checkAll && (
        <div className="yuani-check-summary">
          <label>
            <Checkbox
              indeterminate={mixed}
              size={size}
              color={color}
              readOnly={readOnly}
              form={form}
              disabled={disabled || !available.length || (!all && overLimit)}
              aria-checked={mixed ? 'mixed' : all}
              aria-invalid={props['aria-invalid']}
              aria-describedby={props['aria-describedby']}
              checked={all}
              onChange={() => {
                const next = new Set(selected)
                available.forEach((item) => {
                  if (all) next.delete(item.value)
                  else next.add(item.value)
                })
                commit(next)
              }}
            />
            全选
          </label>
          <span role="status">
            {overLimit ? '最多可选 ' + maximum + ' 项' : '已选 ' + count + ' / ' + available.length}
          </span>
        </div>
      )}
      <div className="yuani-check-options">
        {rows.map((item, i) => {
          const checked = selected.has(item.value)
          const locked = disabled || item.disabled || (!checked && full)
          const hint = item.description ? uid + '-hint-' + i : undefined
          return (
            <label
              key={item.value}
              className="yuani-check-item"
              data-disabled={locked || undefined}
              data-checked={checked || undefined}
            >
              <Checkbox
                disabled={locked}
                size={size}
                color={color}
                readOnly={readOnly}
                name={name}
                form={form}
                value={item.value}
                aria-label={item.label ?? item.value}
                onInvalid={() => setValidated(true)}
                aria-invalid={props['aria-invalid']}
                aria-describedby={[hint, props['aria-describedby']].filter(Boolean).join(' ') || undefined}
                checked={checked}
                onChange={() => {
                  const next = new Set(selected)
                  if (!next.delete(item.value)) next.add(item.value)
                  commit(next)
                }}
              />
              {item.icon && (
                <span aria-hidden className="yuani-check-symbol">
                  {item.icon}
                </span>
              )}
              <span>
                {item.label ?? item.value}
                {item.description && <small id={hint}>{item.description}</small>}
              </span>
              {item.disabled && checked && name && (
                <input type="hidden" name={name} form={form} value={item.value} disabled={disabled} />
              )}
            </label>
          )
        })}
      </div>
    </div>
  )
}
