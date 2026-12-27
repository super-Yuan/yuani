import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarClock, CalendarDays, ChevronDown, Clock3 } from 'lucide-react'
import { CalendarMonth, activeRef, earliest, iso, latest, parse } from './calendar.tsx'
import { anchorPopover } from './popover.ts'
import { DateShortcuts, type DateRange, type DateFieldProps, type RangeFieldProps } from './DateField.tsx'

/** Local calendar values use YYYY-MM-DDTHH:mm without a time zone. */
export type DateTimePickerProps = DateFieldProps<string> & { type?: 'datetime'; minuteStep?: number }
export type DateTimeRangeProps = RangeFieldProps & { type: 'datetimerange'; minuteStep?: number }

type Part = 'date' | 'hour' | 'minute'
const pad = (n: number) => String(n).padStart(2, '0')
const hours = Array.from({ length: 24 }, (_, i) => i)
const dayOf = (n: number) => Math.floor(n / 1440)
const hourStart = (n: number) => Math.floor(n / 60) * 60
const stamp = (n: number) =>
  iso(dayOf(n)) + 'T' + pad((hourStart(n) - dayOf(n) * 1440) / 60) + ':' + pad(n - hourStart(n))

// Count wall-clock minutes from the same origin as CalendarMonth. This also
// keeps times before 1970 and local DST transitions independent of the host.
function read(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return
  const day = parse(value.slice(0, 10))
  if (day !== undefined) return day * 1440 + Number(value.slice(11, 13)) * 60 + Number(value.slice(-2))
}

// Each hour starts at :00, including when the step does not divide 60.
function slot(n: number, step: number, up: boolean) {
  const start = hourStart(n)
  const fraction = (n - start) / step
  return start + Math.min(60, (up ? Math.ceil(fraction) : Math.floor(fraction)) * step)
}

export function DateTimePicker({
  type,
  shortcuts,
  marks,
  renderCell,
  id,
  name,
  form,
  ref,
  style,
  className,
  value,
  defaultValue,
  onChange,
  min,
  max,
  minuteStep = 1,
  disabled,
  clearable = true,
  placeholder,
  'aria-invalid': invalid,
  'aria-describedby': description,
  ...label
}: DateTimePickerProps | DateTimeRangeProps) {
  const { t, timeZone } = useYuaniLocale()
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const activeDay = useRef<HTMLButtonElement>(null)
  const activeHour = useRef<HTMLButtonElement>(null)
  const activeMinute = useRef<HTMLButtonElement>(null)
  useImperativeHandle(ref, () => trigger.current!, [])
  const [local, setLocal] = useState(defaultValue)
  const [visible, setVisible] = useState(false)
  const [draft, setDraft] = useState<number>()
  const [peer, setPeer] = useState<number>()
  const [editingEnd, setEditingEnd] = useState(false)
  const [part, setPart] = useState<Part>('date')
  const [backward, setBackward] = useState(false)
  const range = type === 'datetimerange'
  const title = t(range ? '选择日期时间范围' : '选择日期时间')
  const selection = value === undefined ? local : value
  const values = typeof selection === 'string' ? [selection] : (selection ?? (range ? [] : ['']))
  const text = values.join(' 至 ')
  const selected = read(values[0])
  const last = read(values[1])
  const step = Number.isInteger(minuteStep) && minuteStep >= 1 && minuteStep <= 60 ? minuteStep : 1
  const floor = slot(read(min) ?? earliest * 1440, step, true)
  const high = slot(read(max) ?? latest * 1440 + 1439, step, false)
  const valid = (n?: number) => n !== undefined && n >= floor && n <= high && slot(n, step, false) === n
  const validRange = (a?: number, b?: number) =>
    a !== undefined && b !== undefined && a <= b && valid(a) && valid(b)
  const stale = !!text && !(range ? validRange(selected, last) : valid(selected))
  const blocked = disabled || floor > high
  const open = visible && !blocked
  const panelHeight = 396 + (range ? 56 : 0) + (shortcuts?.length ? 44 : 0)
  const today = clockParts(timeZone).day
  function snap(candidate: number) {
    const before = slot(candidate, step, false)
    const after = slot(candidate, step, true)
    return Math.min(high, Math.max(floor, candidate - before <= after - candidate ? before : after))
  }
  // Keep the first endpoint in the draft while editing the second. Only a
  // confirmed pair updates the submitted values or notifies a controlled form.
  const other = snap(peer ?? last ?? floor)
  const low = editingEnd ? other : floor
  const allowed = (n: number) => n >= low && n <= high
  const active = Math.max(low, snap(draft ?? selected ?? today * 1440))
  const start = editingEnd ? other : active
  const end = editingEnd ? active : Math.max(start, other)
  const day = dayOf(active)
  const hour = (hourStart(active) - day * 1440) / 60
  const minute = active - hourStart(active)
  const date = iso(day)
  const time = pad(hour) + ':' + pad(minute)
  const timeMode = part !== 'date'
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)
  const validHours = hours.filter((h) => {
    const start = day * 1440 + h * 60
    return start <= high && start + minutes[minutes.length - 1] >= low
  })
  const validMinutes = minutes.filter((m) => allowed(hourStart(active) + m))

  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function reset() {
      setLocal(defaultValue)
      setVisible(false)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  useLayoutEffect(() => {
    const popup = panel.current!
    if (!open) {
      if (typeof popup.hidePopover === 'function' && popup.matches(':popover-open')) popup.hidePopover()
      setVisible(false)
      return
    }
    popup.style.removeProperty('max-height')
    popup.scrollTop = 0
    return anchorPopover(trigger.current!, popup, () => setVisible(false), {
      width: 320,
      fixedHeight: panelHeight,
    })
  }, [open, panelHeight])

  useLayoutEffect(() => {
    if (!open) return
    const focused =
      part === 'date' ? activeDay.current : part === 'hour' ? activeHour.current : activeMinute.current
    focused?.focus({ preventScroll: true })
    // Keep focus visible on short screens without scrolling a surrounding dialog.
    if (part === 'date' && focused) {
      const body = focused.closest('.yuani-datetime-month')!
      const item = focused.getBoundingClientRect()
      const bounds = body.getBoundingClientRect()
      if (item.top < bounds.top) body.scrollTop -= bounds.top - item.top + 4
      if (item.bottom > bounds.bottom) body.scrollTop += item.bottom - bounds.bottom + 4
    }
    for (const item of [activeHour.current, activeMinute.current]) {
      if (!item) continue
      const rail = item.parentElement!
      const top = item.offsetTop
      const height = item.offsetHeight
      const nearby = Math.abs(Number(rail.dataset.row) - top) < height * 3
      rail.toggleAttribute('data-tracking', nearby)
      rail.dataset.row = String(top)
      rail.style.setProperty('--yuani-option-y', top + 'px')
      rail.style.setProperty('--yuani-option-height', height + 'px')
      if (!nearby) rail.scrollTop = top - (rail.clientHeight - height) / 2
      else if (top < rail.scrollTop) rail.scrollTop = top
      else if (top + height > rail.scrollTop + rail.clientHeight)
        rail.scrollTop = top + height - rail.clientHeight
    }
  }, [open, part, active, step, editingEnd])

  function show() {
    const instant = clockParts(timeZone)
    const initial = snap(selected ?? instant.day * 1440 + instant.minute)
    setDraft(initial)
    setPeer(last ?? initial + 60)
    setEditingEnd(false)
    setBackward(false)
    setPart('date')
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: string | DateRange | null) {
    if (!open) return
    close()
    if (text === (typeof next === 'string' ? next : (next?.join(' 至 ') ?? ''))) return
    if (value === undefined) setLocal(next)
    if (type === 'datetimerange') {
      if (typeof next !== 'string') onChange?.(next)
    } else if (typeof next === 'string') onChange?.(next)
  }
  function editEnd(next: boolean) {
    setPart('date')
    setBackward(!next)
    setEditingEnd(next)
    setDraft(next ? end : start)
    setPeer(next ? start : end)
  }
  function confirm() {
    if (!range) commit(stamp(active))
    else if (!editingEnd) editEnd(true)
    else commit([stamp(start), stamp(end)])
  }
  function go(target: number) {
    setBackward(target < day)
    const next = Math.min(dayOf(high), Math.max(dayOf(low), target)) * 1440 + hour * 60 + minute
    setDraft(Math.min(high, Math.max(low, next)))
  }
  function move(field: 'hour' | 'minute', n: number) {
    setPart(field)
    setDraft(field === 'hour' ? day * 1440 + n * 60 + minute : hourStart(active) + n)
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>, field: 'hour' | 'minute') {
    if (!open || e.ctrlKey || e.altKey || e.metaKey) return
    const options = field === 'hour' ? validHours : validMinutes
    const index = options.indexOf(field === 'hour' ? hour : minute)
    switch (e.key) {
      case 'ArrowUp':
        move(field, options[index - 1] ?? options[options.length - 1])
        break
      case 'ArrowDown':
        move(field, options[index + 1] ?? options[0])
        break
      case 'ArrowLeft':
        setPart('hour')
        break
      case 'ArrowRight':
        setPart('minute')
        break
      case 'Home':
        move(field, options[0])
        break
      case 'End':
        move(field, options[options.length - 1])
        break
      case 'Enter':
        confirm()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  }
  function column(field: 'hour' | 'minute') {
    const isHour = field === 'hour'
    const enabled = isHour ? validHours : validMinutes
    return (
      <span
        className="yuani-time-column"
        role="listbox"
        aria-label={t(isHour ? '小时' : '分钟')}
        onKeyDown={(e) => navigate(e, field)}
      >
        {(isHour ? hours : minutes).map((n) => {
          const picked = n === (isHour ? hour : minute)
          return (
            <button
              key={n}
              type="button"
              role="option"
              aria-label={pad(n) + ' ' + t(isHour ? '时' : '分')}
              aria-selected={picked}
              tabIndex={picked ? 0 : -1}
              disabled={!enabled.includes(n)}
              ref={picked ? activeRef(isHour ? activeHour : activeMinute) : undefined}
              onFocus={() => setPart(field)}
              onClick={() => move(field, n)}
            >
              {pad(n)}
            </button>
          )
        })}
      </span>
    )
  }
  return (
    <span
      className={['yuani-date', 'yuani-datetime', range && 'yuani-date-range', className]
        .filter(Boolean)
        .join(' ')}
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
        {...label}
        id={id}
        form={form}
        ref={trigger}
        type="button"
        className="yuani-select-trigger"
        disabled={blocked}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={uid}
        aria-invalid={invalid ?? stale}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            e.stopPropagation()
            show()
          }
        }}
      >
        <CalendarClock size={16} aria-hidden />
        <span className="yuani-select-value" key={text} id={uid + '-value'} data-empty={!text || undefined}>
          {text ? (
            range ? (
              <>
                <span>{values[0]?.replace('T', ' ')}</span> {t('至')}{' '}
                <span>{values[1]?.replace('T', ' ')}</span>
              </>
            ) : (
              text.replace('T', ' ')
            )
          ) : (
            (placeholder ?? title)
          )}
        </span>
        <ChevronDown className="yuani-select-arrow" size={16} aria-hidden />
      </button>
      {name &&
        values.map((s, i) => (
          <input
            key={i}
            type="hidden"
            name={typeof name === 'string' ? name : name[i]}
            form={form}
            value={s}
            disabled={blocked || stale}
          />
        ))}
      <span
        id={uid}
        ref={panel}
        className="yuani-calendar yuani-datetime-panel"
        role="dialog"
        aria-label={title}
        style={{ height: panelHeight }}
        data-range={range || undefined}
        data-shortcuts={shortcuts?.length || undefined}
        popover="manual"
        data-open={open || undefined}
        data-backward={backward || undefined}
        inert={!open}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {draft !== undefined && (
          <>
            {range && (
              <span className="yuani-datetime-endpoints" role="group" aria-label={t('编辑日期时间范围')}>
                {[start, end].map((point, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={i === Number(editingEnd)}
                    onClick={() => editEnd(i === 1)}
                  >
                    <small>{t(i === 0 ? '开始' : '结束')}</small>
                    <span>{stamp(point).replace('T', ' ')}</span>
                  </button>
                ))}
              </span>
            )}
            <span className="yuani-datetime-tabs" data-time={timeMode || undefined}>
              <button
                type="button"
                aria-label={t('切换到日期')}
                aria-pressed={!timeMode}
                onClick={() => setPart('date')}
              >
                <CalendarDays size={15} aria-hidden />
                <span key={date}>{date}</span>
              </button>
              <button
                type="button"
                aria-label={t('切换到时间')}
                aria-pressed={timeMode}
                onClick={() => setPart('hour')}
              >
                <Clock3 size={15} aria-hidden />
                <span key={time}>{time}</span>
              </button>
            </span>
            {timeMode ? (
              <span className="yuani-datetime-clock">
                <span className="yuani-datetime-units">
                  <span>{t('小时')}</span>
                  <span>{t('分钟')}</span>
                </span>
                <span className="yuani-time-columns">
                  {column('hour')}
                  {column('minute')}
                </span>
              </span>
            ) : (
              <span className="yuani-datetime-month">
                <CalendarMonth
                  marks={marks}
                  renderCell={renderCell}
                  active={day}
                  activeDay={activeDay}
                  low={dayOf(low)}
                  high={dayOf(high)}
                  today={today}
                  selected={day}
                  move={go}
                  choose={(target) => {
                    go(target)
                    setPart('hour')
                  }}
                />
              </span>
            )}
            {type === 'datetimerange' ? (
              <DateShortcuts
                items={shortcuts}
                valid={([a, b]) => validRange(read(a), read(b))}
                select={([a, b]) => commit([a, b])}
              />
            ) : (
              <DateShortcuts items={shortcuts} valid={(s) => valid(read(s))} select={commit} />
            )}
            <span className="yuani-time-actions">
              {clearable && (
                <button type="button" disabled={!text} onClick={() => commit(range ? null : '')}>
                  {t('清空')}
                </button>
              )}
              <button type="button" onClick={close}>
                {t('取消')}
              </button>
              <button type="button" onClick={confirm}>
                {t(range && !editingEnd ? '下一步' : '确定')}
              </button>
            </span>
          </>
        )}
      </span>
    </span>
  )
}
