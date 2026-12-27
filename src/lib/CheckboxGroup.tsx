import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'
import { Checkbox } from './Elements.tsx'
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
  maxCount?: number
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
  maxCount,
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
  const master = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => group.current!, [])
  const [local, update] = useState(defaultValue)
  const rows = choices(options)
  const selected = new Set(value ?? local)
  const active = rows.filter((item) => selected.has(item.value))
  const available = rows.filter((item) => !item.disabled)
  const fixed = active.filter((item) => item.disabled)
  const count = active.length - fixed.length
  const maximum =
    maxCount !== undefined && Number.isFinite(maxCount) ? Math.max(0, Math.floor(maxCount)) : Infinity
  const full = active.length >= maximum
  const all = available.length > 0 && count === available.length
  const mixed = !all && count > 0
  const overLimit = available.length + fixed.length > maximum

  useLayoutEffect(() => {
    if (master.current) master.current.indeterminate = mixed
  })
  useLayoutEffect(() => {
    const owner = group.current?.querySelector('input')?.form
    function reset(event: Event) {
      if (!event.defaultPrevented) update(defaultValue)
    }
    // The form's onReset may rerender and replace this listener before bubbling.
    owner?.addEventListener('reset', reset, true)
    return () => owner?.removeEventListener('reset', reset, true)
  }, [form, defaultValue, rows.length])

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
      className={['yuani-check-group', className].filter(Boolean).join(' ')}
      data-direction={direction}
    >
      {checkAll && (
        <div className="yuani-check-summary">
          <label>
            <Checkbox
              ref={master}
              form={form}
              disabled={disabled || !available.length || (!all && overLimit)}
              aria-checked={mixed ? 'mixed' : all}
              aria-invalid={props['aria-invalid']}
              aria-describedby={props['aria-describedby']}
              checked={all}
              onChange={(e) => {
                e.currentTarget.indeterminate = mixed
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
                name={name}
                form={form}
                value={item.value}
                aria-label={item.label ?? item.value}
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
