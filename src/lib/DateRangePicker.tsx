import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { CalendarRange, ChevronDown } from 'lucide-react'
import { earliest, latest, useCalendarPopup } from './calendar.tsx'
import { DateShortcuts, type DateRange, type RangeFieldProps } from './DateField.tsx'
import { PeriodGrid, unit, measure } from './PeriodGrid.tsx'
import { periodOf, formatPeriod, parsePeriod, type Period } from './dateValues.ts'

export type { DateRange }
export type DateRangePickerProps = RangeFieldProps & { type?: `${Period}range` }

export function DateRangePicker({
  type = 'daterange',
  shortcuts,
  marks,
  renderCell,
  id,
  ref,
  name,
  form,
  className,
  style,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  disabled,
  clearable = true,
  placeholder,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...label
}: DateRangePickerProps) {
  const { t, timeZone } = useYuaniLocale()
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [anchor, setAnchor] = useState<number>()
  const [hover, preview] = useState<number>()
  const [cursor, setCursor] = useState<number>()
  const [backward, setBackward] = useState(false)
  const [visible, setVisible] = useState(false)
  useImperativeHandle(ref, () => trigger.current!, [])
  const kind = type.slice(0, -5) as Period
  const title = t('选择' + unit[kind] + '范围')
  const today = periodOf(kind, clockParts(timeZone).day)
  const low = parsePeriod(kind, min) ?? periodOf(kind, earliest)
  const high = parsePeriod(kind, max) ?? periodOf(kind, latest)
  const clamp = (day: number) => Math.min(high, Math.max(low, day))
  const range = value === undefined ? local : value
  const first = parsePeriod(kind, range?.[0])
  const last = parsePeriod(kind, range?.[1])
  const validRange = (a?: number, b?: number) =>
    a !== undefined && b !== undefined && a <= b && a >= low && b <= high
  const valid = first !== undefined && last !== undefined && validRange(first, last)
  const blocked = disabled || low > high
  const open = visible && !blocked
  const active = clamp(cursor ?? first ?? today)
  const start = anchor !== undefined && anchor >= low && anchor <= high ? anchor : undefined
  const end = clamp(hover ?? active)
  // The first pick never changes the controlled value or the submitted form fields.
  const band =
    start !== undefined
      ? { start: Math.min(start, end), end: Math.max(start, end), draft: true }
      : valid
        ? { start: first, end: last, draft: false }
        : undefined
  const text = range?.join(' 至 ') ?? ''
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
    setCursor(clamp(first ?? today))
    setAnchor(undefined)
    preview(undefined)
    setBackward(false)
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: DateRange | null) {
    close()
    if (next?.[0] === range?.[0] && next?.[1] === range?.[1]) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  function move(day: number) {
    preview(undefined)
    setBackward(day < active)
    setCursor(clamp(day))
  }
  function choose(day: number) {
    if (!open || day < low || day > high) return
    if (start === undefined) {
      move(day)
      setAnchor(day)
    } else commit([formatPeriod(kind, Math.min(start, day)), formatPeriod(kind, Math.max(start, day))])
  }
  return (
    <span
      className={['yuani-date', 'yuani-date-range', className].filter(Boolean).join(' ')}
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
        id={id}
        form={form}
        ref={trigger}
        className="yuani-select-trigger"
        {...label}
        aria-haspopup="dialog"
        aria-controls={uid}
        aria-expanded={open}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        aria-invalid={invalid ?? (!!range && !valid)}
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
        <CalendarRange size={16} aria-hidden />
        <span className="yuani-select-value" id={uid + '-value'} key={text} data-empty={!text || undefined}>
          {range ? (
            <>
              <span>{range[0]}</span> {t('至')} <span>{range[1]}</span>
            </>
          ) : (
            (placeholder ?? title)
          )}
        </span>
        <ChevronDown size={16} aria-hidden className="yuani-select-arrow" />
      </button>
      {name &&
        valid &&
        range &&
        (typeof name === 'string' ? [name, name] : name).map((key, i) => (
          <input type="hidden" key={i} name={key} form={form} disabled={blocked} value={range[i]} />
        ))}
      <span
        ref={panel}
        id={uid}
        role="dialog"
        popover="manual"
        aria-label={title}
        className="yuani-calendar yuani-range-calendar"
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
              activeDay={activeDay}
              low={low}
              high={high}
              today={today}
              move={move}
              choose={choose}
              selected={start}
              range={band}
              preview={start === undefined ? undefined : preview}
            />
            <DateShortcuts
              items={shortcuts}
              valid={([a, b]) => validRange(parsePeriod(kind, a), parsePeriod(kind, b))}
              select={([a, b]) => commit([a, b])}
            />
            <span className="yuani-calendar-actions">
              <span className="yuani-range-hint" role="status" aria-atomic="true" key={start}>
                {start === undefined ? (
                  t('请选择开始' + unit[kind])
                ) : (
                  <>
                    {t('请选择结束' + unit[kind])}
                    <span>
                      {Math.abs(end - start) + 1} {t(measure[kind])}
                    </span>
                  </>
                )}
              </span>
              {clearable && (
                <button type="button" disabled={!range} onClick={() => commit(null)}>
                  {t('清空')}
                </button>
              )}
              <button type="button" onClick={close}>
                {t('取消')}
              </button>
            </span>
          </>
        )}
      </span>
    </span>
  )
}
