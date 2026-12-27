import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, MapPin, Plus, X } from 'lucide-react'
import { Segmented } from './Segmented.tsx'
import { dayMs, earliest, latest, iso, parse } from './dateValues.ts'
import {
  dayAtMinute,
  localStamp,
  timeLabel,
  scheduleWeek,
  shiftSchedule,
  isHourFree,
  proposeMove,
  prepareSchedule,
  schedulePieces,
  type ScheduleSlot,
  type SchedulePiece,
  type ScheduleEvent,
  type ScheduleView,
} from './scheduleModel.ts'

export type { ScheduleEvent, ScheduleSlot, ScheduleView } from './scheduleModel.ts'

export type ScheduleCalendarProps = {
  events?: readonly ScheduleEvent[]
  value?: string
  defaultValue?: string
  onChange?: (day: string) => void
  view?: ScheduleView
  defaultView?: ScheduleView
  onViewChange?: (view: ScheduleView) => void
  selectedId?: string | null
  defaultSelectedId?: string | null
  onEventSelect?: (event: ScheduleEvent | null) => void
  resources?: readonly string[]
  onEventMove?: (next: ScheduleEvent, previous: ScheduleEvent) => void
  onConflict?: (next: ScheduleEvent, conflict: ScheduleEvent) => void
  onSlotSelect?: (slot: ScheduleSlot) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

const views = [
  { value: 'year', label: '年' },
  { value: 'month', label: '月' },
  { value: 'week', label: '周' },
  { value: 'day', label: '日' },
  { value: 'resources', label: '资源' },
]
const weekday = ['一', '二', '三', '四', '五', '六', '日']
const hours = Array.from({ length: 24 }, (_, i) => i)
const bound = (day: number) => Math.min(latest, Math.max(earliest, day))
const dateOf = (day: number) => new Date(day * dayMs)
const caption = (day: number) => dateOf(day).getUTCMonth() + 1 + '月' + dateOf(day).getUTCDate() + '日'
const duration = (item: SchedulePiece) =>
  item.allDay ? '全天' : timeLabel(item.from) + ' – ' + timeLabel(item.until)

export function ScheduleCalendar({
  events = [],
  value,
  defaultValue,
  onChange,
  view,
  defaultView = 'week',
  onViewChange,
  selectedId,
  defaultSelectedId = null,
  onEventSelect,
  resources = [],
  onEventMove,
  onConflict,
  onSlotSelect,
  disabled,
  className,
  style,
  'aria-label': label = '日程日历',
}: ScheduleCalendarProps) {
  const entries = useMemo(() => prepareSchedule(events), [events])
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs
  const [picked, select] = useState<string | null>(defaultSelectedId)
  const selected = selectedId === undefined ? picked : selectedId
  const first =
    entries.find((entry) => entry.event.id === selected) ??
    entries.find((entry) => entry.event === events[0]) ??
    entries[0]
  const [date, setDate] = useState(() => parse(defaultValue) ?? (first ? dayAtMinute(first.start) : today))
  const active = parse(value) ?? date
  const [localView, setView] = useState(defaultView)
  const mode = view ?? localView
  const [hour, setHour] = useState(9)
  const host = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const restore = useRef<'day' | 'time' | null>(null)
  const monthStart = active - dateOf(active).getUTCDate() + 1
  const [notice, announce] = useState({ text: '', error: false })
  const dragged = useRef(false)
  const resourceView = mode === 'resources'
  const names = useMemo(() => {
    if (!resourceView) return []
    const list = Array.from(new Set([...resources, ...entries.map(({ event }) => event.location || '')]))
    return list.length ? list : ['']
  }, [resourceView, resources, entries])
  const start =
    mode !== 'week' && mode !== 'month' ? active : scheduleWeek(mode === 'month' ? monthStart : active)
  const days = resourceView
    ? names.map(() => active)
    : Array.from({ length: mode === 'month' ? 42 : mode === 'week' ? 7 : 1 }, (_, i) => start + i)
  const items = days.map((day, i) =>
    schedulePieces(
      resourceView ? entries.filter(({ event }) => (event.location || '') === names[i]) : entries,
      day,
    ),
  )
  const current = resourceView ? items.flat().sort((a, b) => a.from - b.from) : items[active - start]
  const selectedItem = current.find((item) => item.event.id === selected)
  const last = bound(start + days.length - 1)
  const heading =
    mode === 'year'
      ? dateOf(active).getUTCFullYear() + ' 年'
      : mode === 'month'
        ? dateOf(active).getUTCFullYear() + ' 年 ' + (dateOf(active).getUTCMonth() + 1) + ' 月'
        : mode === 'day' || resourceView
          ? iso(active)
          : caption(bound(start)) + ' – ' + caption(last)
  const free = hours
    .map((h) => (h + 9) % 24)
    .find((h) => !(active === latest && h === 23) && isHourFree(current, h))
  const timed = items.flat().filter((item) => !item.allDay)
  const allDay = items.some((list) => list.some((item) => item.allDay))
  const earliestHour = timed.reduce((min, item) => Math.min(min, Math.floor(item.from / 60)), 24)
  const target = selectedItem ?? timed.find((item) => item.event.id === selected)
  const targetTop = target?.allDay ? undefined : target?.top
  const targetBottom = target?.bottom

  useLayoutEffect(() => {
    const root = scroller.current
    if (!root) return
    const row = root.querySelector<HTMLElement>('.ysk-hour')
    const offset = earliestHour === 24 ? 8 : Math.max(0, Math.min(18, earliestHour - 1))
    root.scrollTop = offset * (row?.offsetHeight ?? 56)
  }, [mode, start])

  // Follow a new selection in the inner timeline only. Unrelated renders and
  // clearing the selection must preserve the user's scroll position.
  useLayoutEffect(() => {
    const root = scroller.current
    if (!root || targetTop == null || targetBottom == null) return
    const hourHeight = root.querySelector<HTMLElement>('.ysk-hour')?.offsetHeight ?? 56
    const height = root.clientHeight - (root.querySelector<HTMLElement>('.ysk-head')?.offsetHeight ?? 0)
    const top = (targetTop / 60) * hourHeight
    const bottom = (targetBottom / 60) * hourHeight
    if (top >= root.scrollTop && bottom <= root.scrollTop + height) return
    const padding = Math.max(0, Math.min(hourHeight, height - (bottom - top)))
    root.scrollTop = Math.max(0, top - padding)
  }, [mode, start, selected, targetTop, targetBottom])

  useLayoutEffect(() => {
    const root = scroller.current
    const currentDay = host.current?.querySelector<HTMLElement>('[data-date][aria-pressed="true"]')
    if (root && currentDay) {
      const box = currentDay.getBoundingClientRect(),
        bounds = root.getBoundingClientRect()
      if (box.right > bounds.right) root.scrollLeft += box.right - bounds.right + 8
      else if (box.left < bounds.left + 50) root.scrollLeft += box.left - bounds.left - 50
    }
    if (!restore.current) return
    const target =
      restore.current === 'day'
        ? currentDay
        : host.current?.querySelector<HTMLElement>('[data-hour][tabindex="0"]')
    target?.focus()
    restore.current = null
  }, [active, mode, hour])

  function pick(event: ScheduleEvent | null) {
    if (disabled) return
    if (selectedId === undefined) select(event?.id ?? null)
    onEventSelect?.(event)
  }
  function choose(day: number, clear = true) {
    if (disabled || day < earliest || day > latest) return
    if (clear && selected != null) pick(null)
    if (day === active) return
    if (value === undefined) setDate(day)
    onChange?.(iso(day))
  }
  function changeView(next: ScheduleView) {
    if (view === undefined) setView(next)
    onViewChange?.(next)
  }
  function add(day: number, n: number, location?: string) {
    if (!onSlotSelect || disabled || (day === latest && n === 23)) return
    choose(day)
    const minute = day * 1440 + n * 60
    onSlotSelect({
      start: localStamp(minute),
      end: localStamp(minute + 60),
      ...(location ? { location } : {}),
    })
  }
  function navigate(e: KeyboardEvent, day: number, n?: number) {
    if (disabled || e.altKey || e.metaKey || e.ctrlKey) return
    let next = day,
      nextHour = n
    switch (e.key) {
      case 'ArrowLeft':
        next--
        break
      case 'ArrowRight':
        next++
        break
      case 'ArrowUp':
        if (n == null) next -= 7
        else nextHour = Math.max(0, n - 1)
        break
      case 'ArrowDown':
        if (n == null) next += 7
        else nextHour = Math.min(23, n + 1)
        break
      case 'Home':
        if (n == null) next = scheduleWeek(day)
        else nextHour = 0
        break
      case 'End':
        if (n == null) next = scheduleWeek(day) + 6
        else nextHour = 23
        break
      case 'PageUp':
        next = shiftSchedule(day, mode, -1)
        break
      case 'PageDown':
        next = shiftSchedule(day, mode, 1)
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    if (bound(next) === active && (nextHour == null || nextHour === hour)) return
    restore.current = n == null ? 'day' : 'time'
    if (nextHour != null) setHour(nextHour)
    choose(bound(next))
  }
  function dateButton(day: number, index: number) {
    if (day < earliest || day > latest) return <span key={day} />
    const list = items[index]
    const date = dateOf(day)
    return (
      <button
        type="button"
        key={day}
        data-date={iso(day)}
        tabIndex={day === active ? 0 : -1}
        disabled={disabled}
        aria-current={day === today ? 'date' : undefined}
        aria-pressed={day === active}
        aria-label={iso(day) + ' 周' + weekday[day - scheduleWeek(day)] + '，' + list.length + ' 项日程'}
        data-other={(mode === 'month' && date.getUTCMonth() !== dateOf(active).getUTCMonth()) || undefined}
        onClick={() => choose(day)}
        onKeyDown={(e) => navigate(e, day)}
      >
        {mode !== 'month' && <span>周{weekday[day - scheduleWeek(day)]}</span>}
        <b>{date.getUTCDate()}</b>
        {mode === 'month' && (
          <span className="ysk-markers" aria-hidden>
            {list.slice(0, 2).map(({ event }) => (
              <span key={event.id} data-tone={event.tone ?? 'primary'}>
                {event.title}
              </span>
            ))}
            {list.length > 2 && <small>+{list.length - 2}</small>}
          </span>
        )}
      </button>
    )
  }
  function moveEvent(item: SchedulePiece, start: number, location?: string) {
    if (!onEventMove || disabled) return
    const result = proposeMove(entries, item, start, location)
    if (!result) {
      announce({ text: '无法移出日历范围', error: true })
      return
    }
    if (result.conflict) {
      announce({ text: '时间冲突 · ' + result.conflict.title + ' 已占用该时段', error: true })
      onConflict?.(result.event, result.conflict)
      return
    }
    announce({
      text:
        result.event.title +
        ' 已调整至 ' +
        [location, result.event.start.replace('T', ' ')].filter(Boolean).join(' · '),
      error: false,
    })
    onEventMove(result.event, item.event)
    choose(dayAtMinute(start), false)
  }
  function drag(e: import('react').PointerEvent<HTMLButtonElement>, item: SchedulePiece) {
    dragged.current = false
    if (!onEventMove || item.allDay || disabled || !e.isPrimary || e.button !== 0) return
    const el = e.currentTarget,
      root = host.current!
    const x = e.clientX,
      y = e.clientY
    const box = el.getBoundingClientRect()
    const offset = y - box.top
    let track: HTMLElement | null = null
    let stamp = 0
    el.setPointerCapture(e.pointerId)
    const controller = new AbortController()
    const options = { signal: controller.signal }
    function clear() {
      track?.style.removeProperty('--ysk-drop')
      el.removeAttribute('data-moving')
      el.style.removeProperty('translate')
      controller.abort()
    }
    function update(event: PointerEvent) {
      const dx = event.clientX - x,
        dy = event.clientY - y
      if (!dragged.current && Math.hypot(dx, dy) < 5) return
      dragged.current = true
      el.dataset.moving = 'true'
      track?.style.removeProperty('--ysk-drop')
      track =
        document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('.ysk-track') ?? null
      if (!track || !root.contains(track)) {
        track = null
        return
      }
      const bounds = track.getBoundingClientRect()
      const minute = Math.max(
        0,
        Math.min(1425, Math.round(((event.clientY - offset - bounds.top) * 96) / bounds.height) * 15),
      )
      stamp = Number(track.dataset.day) * 1440 + minute
      track.style.setProperty('--ysk-drop', minute / 14.4 + '%')
      el.style.translate = dx + 'px ' + (bounds.top + (minute * bounds.height) / 1440 - box.top) + 'px'
    }
    el.addEventListener('pointermove', update, options)
    el.addEventListener(
      'pointerup',
      (event) => {
        update(event as PointerEvent)
        clear()
        if (track && dragged.current) moveEvent(item, stamp, track.dataset.resource)
      },
      options,
    )
    el.addEventListener('lostpointercapture', clear, options)
    el.addEventListener('pointercancel', clear, options)
  }
  function eventButton(item: SchedulePiece, day: number) {
    const { event, top, bottom, lane, lanes } = item
    const position = item.allDay
      ? undefined
      : {
          top: top / 14.4 + '%',
          height: (bottom - top) / 14.4 + '%',
          left: (lane / lanes) * 100 + '%',
          width: 100 / lanes + '%',
        }
    return (
      <button
        type="button"
        key={event.id}
        disabled={disabled}
        aria-label={caption(day) + ' ' + duration(item) + ' ' + event.title}
        title={event.title + ' · ' + duration(item)}
        aria-pressed={selected === event.id}
        data-tone={event.tone ?? 'primary'}
        className="ysk-event"
        data-movable={(!!onEventMove && !item.allDay) || undefined}
        onPointerDown={(e) => drag(e, item)}
        onKeyDown={(e) => {
          if (
            !onEventMove ||
            item.allDay ||
            !e.altKey ||
            !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
          )
            return
          e.preventDefault()
          const sign = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1
          const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight'
          if (horizontal && resourceView) {
            const target = names[names.indexOf(event.location || '') + sign]
            if (target !== undefined) moveEvent(item, item.start, target)
          } else moveEvent(item, item.start + sign * (horizontal ? 1440 : 15))
        }}
        style={position}
        onClick={(e) => {
          if (dragged.current && e.detail) {
            dragged.current = false
            return
          }
          choose(day, false)
          pick(event)
        }}
      >
        <b>{event.title}</b>
        {!item.allDay && bottom - top >= 56 && (mode === 'day' || lanes === 1) && (
          <span>{timeLabel(item.from)}</span>
        )}
      </button>
    )
  }
  function step(delta: number) {
    const next = shiftSchedule(active, mode, delta)
    const name =
      (delta < 0 ? '上一' : '下一') +
      (mode === 'year' ? '年' : mode === 'month' ? '个月' : mode === 'week' ? '周' : '天')
    return (
      <button
        type="button"
        className="ysk-icon"
        title={name}
        aria-label={name}
        disabled={disabled || next < earliest || next > latest}
        onClick={() => choose(next)}
      >
        {delta < 0 ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
      </button>
    )
  }
  return (
    <div
      ref={host}
      className={['yuani-schedule', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      aria-disabled={disabled}
    >
      <div className="ysk-nav">
        <div className="ysk-arrows">
          {step(-1)}
          <strong role="status">{heading}</strong>
          {step(1)}
        </div>
        <button type="button" className="ysk-today" disabled={disabled} onClick={() => choose(today)}>
          今天
        </button>
        <Segmented
          aria-label="日历视图"
          options={views}
          value={mode}
          disabled={disabled}
          onChange={(next) => changeView(next as ScheduleView)}
        />
      </div>
      {notice.text && (
        <div className="ysk-notice" role={notice.error ? 'alert' : 'status'}>
          {notice.text}
        </div>
      )}
      {mode === 'year' ? (
        <div className="ysk-year">
          {Array.from({ length: 12 }, (_, i) => {
            const day = shiftSchedule(monthStart, 'month', i - dateOf(active).getUTCMonth())
            const next = shiftSchedule(day, 'month', 1)
            const count = entries.filter(
              (entry) => entry.start < next * 1440 && entry.end > day * 1440,
            ).length
            return (
              <button
                key={i}
                type="button"
                disabled={disabled || day > latest || next <= earliest}
                aria-pressed={i === dateOf(active).getUTCMonth()}
                onClick={() => {
                  choose(bound(day))
                  changeView('month')
                }}
              >
                <strong>{i + 1} 月</strong>
                <span>{count ? count + ' 项' : '空闲'}</span>
                <span className="ysk-density" aria-hidden>
                  {Array.from({ length: next - day }, (_, n) => (
                    <i
                      key={n}
                      data-filled={
                        entries.some(
                          (entry) => entry.start < (day + n + 1) * 1440 && entry.end > (day + n) * 1440,
                        ) || undefined
                      }
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      ) : mode === 'month' ? (
        <div key={monthStart} className="ysk-month">
          {weekday.map((name) => (
            <span key={name}>周{name}</span>
          ))}
          {days.map(dateButton)}
        </div>
      ) : (
        <div
          className="ysk-scroll"
          ref={scroller}
          key={mode + start}
          data-view={mode}
          style={resourceView ? ({ '--ysk-resources': names.length } as CSSProperties) : undefined}
        >
          <div className="ysk-head ysk-columns">
            <span className="ysk-gutter">{resourceView ? '资源' : '日期'}</span>
            {resourceView
              ? names.map((name) => (
                  <strong key={name} className="ysk-resource">
                    {name || '未分配'}
                  </strong>
                ))
              : days.map(dateButton)}
            {allDay && (
              <>
                <span className="ysk-gutter">全天</span>
                {days.map((day, i) => (
                  <div key={'all' + i} className="ysk-all">
                    {items[i].filter((item) => item.allDay).map((item) => eventButton(item, day))}
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="ysk-times ysk-columns">
            <div className="ysk-hours">
              {hours.map((n) => (
                <span className="ysk-hour" key={n}>
                  {timeLabel(n * 60)}
                </span>
              ))}
            </div>
            {days.map((day, i) => (
              <div
                className="ysk-track"
                key={i}
                data-day={day}
                data-resource={names[i]}
                data-current={day === active || undefined}
              >
                {hours.map((n) => {
                  const available =
                    day >= earliest &&
                    day <= latest &&
                    !(day === latest && n === 23) &&
                    isHourFree(items[i], n)
                  return onSlotSelect && day >= earliest && day <= latest ? (
                    <button
                      className="ysk-slot"
                      key={n}
                      type="button"
                      disabled={disabled}
                      aria-disabled={!available}
                      data-hour={n}
                      tabIndex={active === day && n === hour ? 0 : -1}
                      onKeyDown={(e) => navigate(e, day, n)}
                      aria-label={
                        (resourceView ? (names[i] || '未分配') + ' ' : '') +
                        iso(day) +
                        ' ' +
                        timeLabel(n * 60) +
                        (available ? ' 新增日程' : ' 已占用')
                      }
                      onClick={() => {
                        if (available) {
                          setHour(n)
                          add(day, n, names[i])
                        }
                      }}
                    >
                      {available && <Plus size={15} aria-hidden />}
                    </button>
                  ) : (
                    <span className="ysk-slot" key={n} />
                  )
                })}
                {items[i].filter((item) => !item.allDay).map((item) => eventButton(item, day))}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="ysk-agenda">
        <div className="ysk-label">
          <strong>
            {caption(active)} · {current.length} 项日程
          </strong>
          {onSlotSelect && (
            <button
              type="button"
              className="ysk-add"
              disabled={disabled || free == null || (active === latest && free === 23)}
              onClick={() => {
                if (free != null) add(active, free)
              }}
            >
              <Plus size={15} aria-hidden />
              新增日程
            </button>
          )}
        </div>
        {selectedItem && (
          <div
            className="ysk-detail"
            key={selectedItem.event.id}
            role="region"
            aria-label="日程详情"
            data-tone={selectedItem.event.tone ?? 'primary'}
          >
            <div className="ysk-label">
              <strong>{selectedItem.event.title}</strong>
              <button
                type="button"
                aria-label="关闭日程详情"
                disabled={disabled}
                className="ysk-icon"
                onClick={() => pick(null)}
              >
                <X size={15} aria-hidden />
              </button>
            </div>
            <div>
              {selectedItem.event.start.replace('T', ' ')} – {selectedItem.event.end.replace('T', ' ')}
            </div>
            {selectedItem.event.location && (
              <span>
                <MapPin size={14} aria-hidden /> {selectedItem.event.location}
              </span>
            )}
            {selectedItem.event.description && <p>{selectedItem.event.description}</p>}
          </div>
        )}
        {!current.length && <div className="ysk-hint">这一天暂无日程</div>}
        {current.map((item) => (
          <button
            type="button"
            key={item.event.id}
            className="ysk-entry"
            disabled={disabled}
            aria-expanded={selected === item.event.id}
            data-tone={item.event.tone ?? 'primary'}
            onClick={() => pick(selected === item.event.id ? null : item.event)}
          >
            <i aria-hidden />
            <span>{duration(item)}</span>
            <strong>{item.event.title}</strong>
            <ChevronDown size={14} aria-hidden />
          </button>
        ))}
      </div>
      {events.length !== entries.length && (
        <div role="status" className="ysk-error">
          已跳过 {events.length - entries.length} 项时间或标识无效的日程。
        </div>
      )}
    </div>
  )
}
