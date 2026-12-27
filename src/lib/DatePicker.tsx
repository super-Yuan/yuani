import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { earliest, latest, useCalendarPopup } from './calendar.tsx'
import { DateShortcuts, type DateFieldProps, type RangeFieldProps } from './DateField.tsx'
import { DateRangePicker } from './DateRangePicker.tsx'
import { DateTimePicker, type DateTimePickerProps, type DateTimeRangeProps } from './DateTimePicker.tsx'
import { PeriodGrid, unit, current } from './PeriodGrid.tsx'
import { periodOf, formatPeriod, parsePeriod, type Period } from './dateValues.ts'

type SelectionProps =
  | (DateFieldProps<string> & { type?: Period })
  | (DateFieldProps<readonly string[], string[]> & { type: 'dates' })
type PeriodRangeProps = RangeFieldProps & { type: `${Period}range` }

export type DatePickerProps =
  | SelectionProps
  | PeriodRangeProps
  | (DateTimePickerProps & { type: 'datetime' })
  | DateTimeRangeProps

function isPeriodRange(props: SelectionProps | PeriodRangeProps): props is PeriodRangeProps {
  return !!props.type?.endsWith('range')
}

export function DatePicker(props: DatePickerProps) {
  const trigger = useRef<HTMLButtonElement>(null)
  const key = props.type ?? 'date'
  useImperativeHandle(props.ref, () => trigger.current!, [key])
  const field: DatePickerProps = { ...props, ref: trigger }
  if (field.type === 'datetime' || field.type === 'datetimerange')
    return <DateTimePicker key={key} {...field} />
  if (isPeriodRange(field)) return <DateRangePicker key={key} {...field} />
  return <DateSelection key={key} {...field} />
}

function DateSelection({
  type,
  shortcuts,
  marks,
  renderCell,
  id,
  name,
  form,
  ref,
  className,
  style,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  clearable = true,
  min,
  max,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...label
}: SelectionProps) {
  const { t, timeZone, name: language } = useYuaniLocale()
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [draft, setDraft] = useState<readonly string[]>([])
  const [cursor, setCursor] = useState<number>()
  const [backward, setBackward] = useState(false)
  const [visible, setVisible] = useState(false)
  useImperativeHandle(ref, () => trigger.current!, [])
  const multiple = type === 'dates'
  const kind = multiple ? 'date' : (type ?? 'date')
  const title = t(multiple ? '选择多个日期' : '选择' + unit[kind])
  const today = periodOf(kind, clockParts(timeZone).day)
  const low = parsePeriod(kind, min) ?? periodOf(kind, earliest)
  const high = parsePeriod(kind, max) ?? periodOf(kind, latest)
  const allowed = (day: number) => day >= low && day <= high
  const clamp = (day: number) => Math.min(high, Math.max(low, day))
  const selection = value ?? local ?? (multiple ? [] : '')
  const values = typeof selection === 'string' ? [selection] : [...new Set(selection)].sort()
  const text = values.join(language.startsWith('zh') ? '、' : ', ')
  const displayed = text || (placeholder ?? title)
  const caption = label['aria-label']?.trim()
  const labelledBy = label['aria-labelledby']?.trim()
  const selected = parsePeriod(kind, values[0])
  const valid = (s: string) => {
    const day = parsePeriod(kind, s)
    return day !== undefined && allowed(day)
  }
  const invalidDate = (multiple || !!text) && !values.every(valid)
  const blocked = disabled || low > high
  const open = visible && !blocked
  const active = clamp(cursor ?? selected ?? today)

  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function reset() {
      setLocal(defaultValue)
      setVisible(false)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  const activeDay = useCalendarPopup(trigger, panel, active, open, clearable, setVisible)

  function show() {
    setCursor(clamp(selected ?? today))
    if (multiple) setDraft(values.filter(valid))
    setBackward(false)
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: string[]) {
    if (!open) return
    close()
    if (next.join(language.startsWith('zh') ? '、' : ', ') === text) return
    if (value === undefined) setLocal(multiple ? next : (next[0] ?? ''))
    if (type === 'dates') onChange?.(next)
    else onChange?.(next[0] ?? '')
  }
  function choose(day: number) {
    if (!open || !allowed(day)) return
    const next = formatPeriod(kind, day)
    if (!multiple) return commit([next])
    move(day)
    setDraft(draft.includes(next) ? draft.filter((d) => d !== next) : [...draft, next].sort())
  }
  function move(target: number) {
    setBackward(target < active)
    setCursor(clamp(target))
  }

  return (
    <span
      className={['yuani-date', className].filter(Boolean).join(' ')}
      style={style}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        id={id}
        form={form}
        className="yuani-select-trigger"
        aria-label={caption && !caption.includes(displayed) ? caption + ' ' + displayed : caption}
        aria-labelledby={labelledBy ? labelledBy + ' ' + uid + '-value' : undefined}
        aria-haspopup="dialog"
        aria-controls={uid}
        aria-expanded={open}
        aria-invalid={invalid ?? invalidDate}
        aria-describedby={caption || labelledBy ? description : [description, uid + '-value'].filter(Boolean).join(' ')}
        disabled={blocked}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            e.stopPropagation()
            show()
          }
        }}
      >
        <CalendarDays size={16} aria-hidden />
        {multiple && values.length > 1 && (
          <span className="yuani-date-count">{t('{count} 天', { count: values.length })}</span>
        )}
        <span
          id={uid + '-value'}
          key={text}
          className="yuani-select-value"
          data-empty={!text || undefined}
          title={multiple && text ? text : undefined}
        >
          {displayed}
        </span>
        <ChevronDown size={16} aria-hidden className="yuani-select-arrow" />
      </button>
      {name &&
        values.map((item, i) => (
          <input
            key={i}
            type="hidden"
            name={name}
            value={item}
            disabled={blocked || invalidDate}
            form={form}
          />
        ))}
      <span
        id={uid}
        ref={panel}
        popover="manual"
        role="dialog"
        aria-label={title}
        className="yuani-calendar"
        inert={!open}
        data-open={open || undefined}
        data-backward={backward || undefined}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {cursor !== undefined && (
          <>
            <PeriodGrid
              marks={marks}
              renderCell={renderCell}
              kind={kind}
              active={active}
              low={low}
              high={high}
              today={today}
              activeDay={activeDay}
              move={move}
              choose={choose}
              selected={selected}
              selections={multiple ? new Set(draft.map((s) => parsePeriod('date', s)!)) : undefined}
            />
            {type === 'dates' ? (
              <DateShortcuts
                items={shortcuts}
                valid={(v) => v.length > 0 && v.every(valid)}
                select={(v) => commit([...new Set(v)].sort())}
              />
            ) : (
              <DateShortcuts items={shortcuts} valid={valid} select={(s) => commit([s])} />
            )}
            <span className={multiple ? 'yuani-time-actions yuani-dates-actions' : 'yuani-calendar-actions'}>
              {multiple && (
                <span className="yuani-range-hint" role="status">
                  {t('已选 {count} 天', { count: draft.length })}
                </span>
              )}
              {clearable && (
                <button
                  type="button"
                  disabled={!text && (!multiple || !draft.length)}
                  onClick={() => commit([])}
                >
                  {t('清空')}
                </button>
              )}
              {multiple ? (
                <>
                  <button type="button" onClick={close}>
                    {t('取消')}
                  </button>
                  <button
                    type="button"
                    disabled={(!clearable && !draft.length) || !draft.every(valid)}
                    onClick={() => commit([...draft])}
                  >
                    {t('确定')}
                  </button>
                </>
              ) : (
                <button type="button" disabled={!allowed(today)} onClick={() => choose(today)}>
                  {t(current[kind])}
                </button>
              )}
            </span>
          </>
        )}
      </span>
    </span>
  )
}
