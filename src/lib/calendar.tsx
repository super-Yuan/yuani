import { useYuaniLocale } from './localeContext.ts'
import { useLayoutEffect, useMemo, useRef, type RefObject, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import type { DateFieldProps } from './DateField.tsx'
import { anchorPopover } from './popover.ts'
import { parse, earliest, latest, dayMs, iso } from './dateValues.ts'

const asDate = (day: number) => new Date(day * dayMs)

function shiftMonth(day: number, delta: number) {
  const date = asDate(day)
  const original = date.getUTCDate()
  date.setUTCMonth(date.getUTCMonth() + delta + 1, 0)
  date.setUTCDate(Math.min(original, date.getUTCDate()))
  return date.getTime() / dayMs
}

function monthKey(day: number) {
  const date = asDate(day)
  return date.getUTCFullYear() * 12 + date.getUTCMonth()
}

export { parse, earliest, latest, dayMs, iso }

// Moving backwards can mount the new roving tab stop before detaching the
// previous one. A late cleanup must only release its own button.
export function activeRef(target: RefObject<HTMLButtonElement | null>) {
  let attached: HTMLButtonElement | null = null
  return (node: HTMLButtonElement | null) => {
    if (node || target.current === attached) target.current = node
    attached = node
  }
}

export function useCalendarPopup(
  trigger: RefObject<HTMLButtonElement | null>,
  panel: RefObject<HTMLSpanElement | null>,
  active: number,
  open: boolean,
  clearable: boolean,
  setVisible: (open: boolean) => void,
) {
  const activeDay = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const popup = panel.current!
    if (!open) {
      if (typeof popup.hidePopover === 'function' && popup.matches(':popover-open')) popup.hidePopover()
      setVisible(false)
      return
    }
    return anchorPopover(trigger.current!, popup, () => setVisible(false), {
      width: 312,
      minHeight: 240,
      maxHeight: 400,
    })
  }, [open, clearable, panel, trigger, setVisible])

  useLayoutEffect(() => {
    const button = activeDay.current
    const popup = panel.current!
    if (!open || !button) return
    button.focus({ preventScroll: true })
    // On short screens scroll only the calendar, never its containing document.
    const item = button.getBoundingClientRect()
    const bounds = popup.getBoundingClientRect()
    if (item.top < bounds.top) popup.scrollTop -= bounds.top - item.top + 6
    else if (item.bottom > bounds.bottom) popup.scrollTop += item.bottom - bounds.bottom + 6
  }, [active, open, panel])

  return activeDay
}

export type CalendarMonthProps = {
  active: number
  activeDay: RefObject<HTMLButtonElement | null>
  low: number
  high: number
  today: number
  move: (day: number) => void
  choose: (day: number) => void
  selected?: number
  selections?: ReadonlySet<number>
  range?: { start: number; end: number; draft: boolean }
  preview?: (day?: number) => void
  marks?: DateFieldProps<string>['marks']
  renderCell?: DateFieldProps<string>['renderCell']
  disabled?: boolean
}

export function rangePosition(day: number, range: CalendarMonthProps['range']) {
  if (!range || day < range.start || day > range.end) return
  if (range.start === range.end) return 'only'
  if (day === range.start) return 'start'
  if (day === range.end) return 'end'
  return 'middle'
}

export function CalendarMonth({
  active,
  activeDay,
  low,
  high,
  today,
  move,
  choose,
  selected,
  selections,
  range,
  preview,
  marks,
  renderCell,
  disabled,
}: CalendarMonthProps) {
  const { name: language, t, dir, firstDayOfWeek } = useYuaniLocale()
  const chinese = language.startsWith('zh')
  const weekday = (day: number) => (asDate(day).getUTCDay() - firstDayOfWeek + 7) % 7
  const dayFormat = useMemo(
    () =>
      chinese
        ? undefined
        : new Intl.DateTimeFormat(language, {
            timeZone: 'UTC',
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
    [language, chinese],
  )
  const monthFormat = useMemo(
    () =>
      chinese
        ? undefined
        : new Intl.DateTimeFormat(language, { timeZone: 'UTC', month: 'long', year: 'numeric' }),
    [language, chinese],
  )
  const weekdays = useMemo(() => {
    const full = new Intl.DateTimeFormat(language, { timeZone: 'UTC', weekday: 'long' })
    const short = chinese
      ? undefined
      : new Intl.DateTimeFormat(language, { timeZone: 'UTC', weekday: 'short' })
    return Array.from({ length: 7 }, (_, i) => {
      const index = (firstDayOfWeek + i) % 7
      const sample = asDate(3 + index)
      return { short: short?.format(sample) ?? '日一二三四五六'[index], full: full.format(sample) }
    })
  }, [language, chinese, firstDayOfWeek])
  const allowed = (day: number) => day >= low && day <= high
  const date = asDate(active)
  const month = monthKey(active)
  const header =
    monthFormat?.format(date) ?? date.getUTCFullYear() + ' 年 ' + (date.getUTCMonth() + 1) + ' 月'
  const first = active - date.getUTCDate() + 1
  const start = first - weekday(first)

  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    let target: number
    switch (e.key) {
      case 'ArrowLeft':
        target = active + (dir === 'rtl' ? 1 : -1)
        break
      case 'ArrowRight':
        target = active + (dir === 'rtl' ? -1 : 1)
        break
      case 'ArrowUp':
        target = active - 7
        break
      case 'ArrowDown':
        target = active + 7
        break
      case 'Home':
        target = active - weekday(active)
        break
      case 'End':
        target = active + 6 - weekday(active)
        break
      case 'PageUp':
        target = shiftMonth(active, e.shiftKey ? -12 : -1)
        break
      case 'PageDown':
        target = shiftMonth(active, e.shiftKey ? 12 : 1)
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    move(target)
  }
  function arrow(delta: number, name: string, Icon: typeof ChevronLeft) {
    const outside = month + delta < monthKey(low) || month + delta > monthKey(high)
    return (
      <button
        type="button"
        disabled={disabled || outside}
        aria-label={t(name)}
        onClick={() => move(shiftMonth(active, delta))}
      >
        <Icon size={16} aria-hidden style={dir === 'rtl' ? { transform: 'scaleX(-1)' } : undefined} />
      </button>
    )
  }

  return (
    <>
      <span className="yuani-calendar-nav">
        {arrow(-12, '上一年', ChevronsLeft)}
        {arrow(-1, '上个月', ChevronLeft)}
        <strong role="status" aria-atomic="true">
          <span key={month}>{header}</span>
        </strong>
        {arrow(1, '下个月', ChevronRight)}
        {arrow(12, '下一年', ChevronsRight)}
      </span>
      <span
        className="yuani-calendar-grid"
        role="grid"
        aria-label={header}
        aria-multiselectable={range || preview || selections ? true : undefined}
        onPointerLeave={preview ? () => preview() : undefined}
        onKeyDown={navigate}
      >
        <span role="row">
          {weekdays.map((day) => (
            <span key={day.full} role="columnheader" aria-label={day.full}>
              {day.short}
            </span>
          ))}
        </span>
        <span role="rowgroup" key={month}>
          {Array.from({ length: 6 }, (_, week) => (
            <span role="row" key={week}>
              {weekdays.map((name, i) => {
                const day = start + week * 7 + i
                const d = asDate(day)
                const band = rangePosition(day, range)
                if (day < earliest || day > latest) return <span role="gridcell" key={i} />
                const value = iso(day)
                const mark = marks?.[value]
                const chosen = range && !range.draft ? !!band : selections ? selections.has(day) : day === selected
                const adjacent = monthKey(day) !== month
                const unavailable = !!disabled || !allowed(day)
                const label = String(d.getUTCDate())
                return (
                  <button
                    role="gridcell"
                    key={i}
                    type="button"
                    aria-selected={chosen}
                    data-band={band}
                    data-mark={mark || undefined}
                    data-preview={(band && range?.draft) || undefined}
                    onPointerEnter={
                      preview
                        ? (e) => {
                            if (e.pointerType !== 'touch') preview(allowed(day) ? day : undefined)
                          }
                        : undefined
                    }
                    aria-label={
                      (dayFormat?.format(d) ??
                        d.getUTCFullYear() +
                          '年' +
                          (d.getUTCMonth() + 1) +
                          '月' +
                          d.getUTCDate() +
                          '日 星期' +
                          name.short) + (mark ? (chinese ? '，' : ', ') + mark : '')
                    }
                    aria-current={day === today ? 'date' : undefined}
                    data-adjacent={adjacent || undefined}
                    tabIndex={active === day ? 0 : -1}
                    ref={active === day ? activeRef(activeDay) : undefined}
                    disabled={unavailable}
                    onClick={() => choose(day)}
                  >
                    {renderCell?.({
                      value, label, type: 'date', selected: chosen, today: day === today,
                      adjacent, disabled: unavailable, mark,
                    }) ?? label}
                  </button>
                )
              })}
            </span>
          ))}
        </span>
      </span>
    </>
  )
}
