import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'
import { Radio } from './Choice.tsx'
import { choices, type MultiSelectOption } from './MultiSelect.tsx'

export type RadioGroupOption = MultiSelectOption
export type RadioGroupProps = Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'role' | 'onChange' | 'defaultValue'
> & {
  options: readonly (string | RadioGroupOption)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  direction?: 'horizontal' | 'vertical'
  variant?: 'default' | 'card' | 'button'
  readOnly?: boolean
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  required?: boolean
  name?: string
  form?: string
}

export function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  direction = 'horizontal',
  variant = 'default',
  readOnly,
  size,
  color,
  style,
  disabled = false,
  required = false,
  name,
  form,
  ref,
  className,
  ...props
}: RadioGroupProps) {
  const uid = useId()
  const group = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => group.current!, [])
  const [local, update] = useState(defaultValue)
  const rows = choices(options)
  const selected = value ?? local
  useLayoutEffect(() => {
    const owner = group.current?.querySelector('input')?.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && value === undefined && group.current) update(defaultValue)
      })
    }
    // The form's onReset may rerender and replace this listener before bubbling.
    owner?.addEventListener('reset', reset, true)
    return () => owner?.removeEventListener('reset', reset, true)
  }, [form, defaultValue, value, rows.length])

  return (
    <div
      {...props}
      ref={group}
      role="radiogroup"
      aria-orientation={direction}
      aria-disabled={disabled || undefined}
      aria-required={required || undefined}
      aria-readonly={readOnly || undefined}
      data-size={size}
      style={color ? { ...style, '--yuani-choice-color': color } as typeof style : style}
      onKeyDown={event => {
        props.onKeyDown?.(event)
        if (readOnly || event.defaultPrevented || disabled || event.metaKey || event.ctrlKey || event.altKey ||
          (event.key !== 'Home' && event.key !== 'End')) return
        const options = event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]:enabled')
        const option = options[event.key === 'Home' ? 0 : options.length - 1]
        if (!option) return
        event.preventDefault()
        option.focus()
        if (!option.checked) option.click()
      }}
      className={['yuani-radio-group', className].filter(Boolean).join(' ')}
      data-direction={direction}
      data-variant={variant}
    >
      {rows.map((item, i) => {
        const checked = selected === item.value
        const hint = item.description ? uid + '-hint-' + i : undefined
        return (
          <label className="yuani-radio-item" key={item.value} data-checked={checked || undefined}>
            <Radio
              name={name || uid}
              form={form}
              value={item.value}
              size={size}
              color={color}
              readOnly={readOnly}
              disabled={disabled || item.disabled}
              required={required}
              aria-label={item.label ?? item.value}
              aria-invalid={props['aria-invalid']}
              aria-describedby={[hint, props['aria-describedby']].filter(Boolean).join(' ') || undefined}
              checked={checked}
              onChange={() => {
                if (value === undefined) update(item.value)
                onChange?.(item.value)
              }}
            />
            {item.icon && (
              <span aria-hidden className="yuani-radio-symbol">
                {item.icon}
              </span>
            )}
            <span>
              {item.label ?? item.value}
              {item.description && <small id={hint}>{item.description}</small>}
            </span>
          </label>
        )
      })}
    </div>
  )
}
