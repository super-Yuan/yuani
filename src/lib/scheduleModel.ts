import { dayMs, iso, parse, earliest, latest } from './dateValues.ts'

export type ScheduleView = 'month' | 'week' | 'day' | 'year' | 'resources'
export type ScheduleSlot = { start: string; end: string; location?: string }
export type ScheduleEvent = ScheduleSlot & {
  id: string
  title: string
  description?: string
  tone?: 'primary' | 'success' | 'warning' | 'info' | 'danger'
}

export type ScheduleEntry = {
  event: ScheduleEvent
  start: number
  end: number
  allDay: boolean
}
export type SchedulePiece = ScheduleEntry & {
  from: number
  until: number
  lane: number
  lanes: number
  top: number
  bottom: number
}

export function dayAtMinute(stamp: number) {
  return Math.floor(stamp / 1440)
}
export function timeLabel(minute: number) {
  return String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
}
export function localStamp(stamp: number) {
  const day = dayAtMinute(stamp)
  return iso(day) + 'T' + timeLabel(stamp - day * 1440)
}
function stamp(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})(?:[ T]([01]\d|2[0-3]):([0-5]\d))?$/.exec(value)
  const day = parse(match?.[1])
  return match && day !== undefined ? day * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0) : NaN
}
export function prepareSchedule(events: readonly ScheduleEvent[]) {
  const ids = new Set<string>()
  const list: ScheduleEntry[] = []
  for (const event of events) {
    const start = stamp(event.start)
    const end = stamp(event.end)
    if (!(end > start) || !event.id || ids.has(event.id)) continue
    ids.add(event.id)
    list.push({ event, start, end, allDay: event.start.length === 10 && event.end.length === 10 })
  }
  return list.sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start || b.end - a.end)
}

// Divide overlapping intervals into lanes independently for each connected group.
// Reserve a small hit area for brief appointments and keep it inside the day.
export function schedulePieces(entries: readonly ScheduleEntry[], day: number) {
  const start = day * 1440
  const pieces: SchedulePiece[] = []
  let first = 0,
    edge = 0
  const ends: number[] = []
  function finish() {
    for (let i = first; i < pieces.length; i++) if (!pieces[i].allDay) pieces[i].lanes = ends.length
    first = pieces.length
    ends.length = 0
  }
  for (const entry of entries) {
    if (entry.end <= start || entry.start >= start + 1440) continue
    const from = Math.max(0, entry.start - start)
    const until = Math.min(1440, entry.end - start)
    const top = Math.min(from, 1410)
    const bottom = Math.max(until, top + 30)
    let lane = 0
    if (!entry.allDay) {
      if (top >= edge) finish()
      lane = ends.findIndex((end) => end <= top)
      if (lane < 0) lane = ends.length
      ends[lane] = bottom
      edge = Math.max(edge, bottom)
    }
    pieces.push({ ...entry, from, until, top, bottom, lane, lanes: 1 })
  }
  finish()
  return pieces
}
export function isHourFree(items: readonly SchedulePiece[], hour: number) {
  return !items.some((item) => item.from < (hour + 1) * 60 && item.until > hour * 60)
}
export function scheduleWeek(day: number) {
  return day - ((new Date(day * dayMs).getUTCDay() + 6) % 7)
}
export function shiftSchedule(day: number, view: ScheduleView, delta: number) {
  if (view === 'year') return shiftSchedule(day, 'month', 12 * delta)
  if (view !== 'month') return day + (view === 'week' ? 7 : 1) * delta
  const date = new Date(day * dayMs)
  const old = date.getUTCDate()
  date.setUTCMonth(date.getUTCMonth() + delta + 1, 0)
  date.setUTCDate(Math.min(old, date.getUTCDate()))
  return date.getTime() / dayMs
}

// A move preserves the duration, including overnight bookings. End times are exclusive.
export function proposeMove(
  entries: readonly ScheduleEntry[],
  item: ScheduleEntry,
  start: number,
  location = item.event.location,
) {
  const end = start + item.end - item.start
  if (!Number.isInteger(start) || dayAtMinute(start) < earliest || dayAtMinute(end) > latest || item.allDay)
    return null
  const conflict = entries.find(
    (other) =>
      other.event.id !== item.event.id &&
      (other.event.location || '') === (location || '') &&
      other.start < end &&
      other.end > start,
  )
  return {
    event: { ...item.event, start: localStamp(start), end: localStamp(end), location },
    conflict: conflict?.event,
  }
}
