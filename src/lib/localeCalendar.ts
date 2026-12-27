/** Civil dates use UTC day numbers. Only "now" uses the configured time zone.
 * Never reinterpret ISO strings supplied by the application. */
export function clockParts(timeZone?: string, now = new Date()) {
  if (!timeZone) {
    return {
      day: Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
      minute: now.getHours() * 60 + now.getMinutes(),
    }
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hourCycle: 'h23',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(now)
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return {
    day: Date.UTC(read('year'), read('month') - 1, read('day')) / 86400000,
    minute: read('hour') * 60 + read('minute'),
  }
}
