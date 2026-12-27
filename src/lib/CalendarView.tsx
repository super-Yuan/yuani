import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { CalendarMonth, earliest, latest, parse, iso } from './calendar.tsx'

export type CalendarProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange' | 'defaultValue'> & {
  value?: string
  defaultValue?: string
  onChange?: (day: string) => void
  min?: string
  max?: string
  marks?: Readonly<Record<string, string>>
  name?: string
  form?: string
  disabled?: boolean
}

export function Calendar({
  value,
  defaultValue = '',
  onChange,
  min,
  max,
  marks,
  name,
  form,
  disabled,
  className,
  'aria-label': label,
  'aria-invalid': invalid,
  ...props
}: CalendarProps) {
  const { t, timeZone } = useYuaniLocale()
  const dayButton = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const restore = useRef(false)
  const [local, setLocal] = useState(defaultValue)
  const [cursor, point] = useState<{ day: number; origin: string; backward: boolean }>()
  const text = value ?? local
  const day = parse(text)
  const today = clockParts(timeZone).day
  const low = parse(min) ?? earliest
  const high = parse(max) ?? latest
  const blocked = disabled || low > high
  const selected = day !== undefined && day >= low && day <= high ? day : undefined
  const focus = cursor?.origin === text ? cursor.day : (day ?? today)
  const active = Math.max(low, Math.min(high, focus))

  useLayoutEffect(() => {
    const owner = field.current?.form ?? dayButton.current?.form
    function reset() {
      setLocal(defaultValue)
      point(undefined)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, name, defaultValue])

  useLayoutEffect(() => {
    if (restore.current) dayButton.current?.focus({ preventScroll: true })
    restore.current = false
  })

  function move(target: number) {
    if (blocked) return
    // Arrow keys move focus with the grid. Month controls keep focus for repeated jumps.
    restore.current = document.activeElement === dayButton.current
    point({ day: target, origin: text, backward: target < active })
  }
  function choose(target: number) {
    if (blocked || target < low || target > high) return
    move(target)
    restore.current = true
    const next = iso(target)
    if (next === text) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  return (
    <div
      role="group"
      {...props}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : t('日历'))}
      className={['yuani-calendar', 'yuani-month-view', className].filter(Boolean).join(' ')}
      data-open
      data-backward={cursor?.backward || undefined}
      aria-disabled={blocked || undefined}
      aria-invalid={invalid ?? (!!text && selected === undefined)}
    >
      <CalendarMonth
        active={active}
        activeDay={dayButton}
        low={low}
        high={high}
        today={today}
        move={move}
        choose={choose}
        selected={selected}
        marks={marks}
        disabled={blocked}
      />
      {name && (
        <input
          type="hidden"
          ref={field}
          name={name}
          form={form}
          value={selected === undefined ? '' : text}
          disabled={blocked || selected === undefined}
        />
      )}
    </div>
  )
}
