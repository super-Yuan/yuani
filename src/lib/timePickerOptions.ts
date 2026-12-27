export type ClockFormat = 'HH:mm' | 'hh:mm A' | 'h:mm a'
export type TimeShortcut<T> = { label: string; value: T; disabled?: boolean }
export const pad = (n: number) => String(n).padStart(2, '0')
export function parse(text?: string) {
  if (!text || !/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return
  return Number(text.slice(0, 2)) * 60 + Number(text.slice(-2))
}
export function clock(n: number, format: ClockFormat = 'HH:mm') {
  const h = Math.floor(n / 60)
  const m = ':' + pad(n % 60)
  if (format === 'HH:mm') return pad(h) + m
  const period = h < 12 ? 'AM' : 'PM'
  return format === 'hh:mm A'
    ? pad(h % 12 || 12) + m + ' ' + period
    : (h % 12 || 12) + m + ' ' + period.toLowerCase()
}
export function nearest(values: number[], n: number) {
  return values.reduce((a, b) => (Math.abs(n - b) < Math.abs(n - a) ? b : a), values[0] ?? 0)
}
function steps(size: number, step: number) {
  const interval = Number.isInteger(step) && step > 0 && step <= size ? step : 1
  return Array.from({ length: Math.ceil(size / interval) }, (_, i) => i * interval)
}
export function timeOptions(
  low: number,
  high: number,
  hourStep: number,
  minuteStep: number,
  disabledTime?: (hour: number, minute: number) => boolean,
) {
  const hours = steps(24, hourStep)
  const minutes = steps(60, minuteStep)
  const byHour: number[][] = Array.from({ length: 24 }, () => [])
  for (const hour of hours) {
    byHour[hour] = minutes.filter((minute) => {
      const n = hour * 60 + minute
      return n >= low && n <= high && !disabledTime?.(hour, minute)
    })
  }
  const enabledHours = hours.filter((h) => byHour[h].length)
  const slots = enabledHours.flatMap((h) => byHour[h].map((m) => h * 60 + m))
  return { hours, minutes, byHour, enabledHours, slots }
}
