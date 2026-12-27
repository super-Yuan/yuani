// Keys for full date picker phrases. Translate only after composing the key.
export const unit = { date: '日期', week: '周', month: '月份', quarter: '季度', year: '年份' }
export const measure = { date: '天', week: '周', month: '个月', quarter: '个季度', year: '年' }
export const current = { date: '今天', week: '本周', month: '本月', quarter: '本季度', year: '今年' }

// Local calendar input, UTC day arithmetic. DST changes never shift a day.
const dayMs = 86_400_000
const asDate = (day: number) => new Date(day * dayMs)
const iso = (day: number) => asDate(day).toISOString().slice(0, 10)

function parse(text?: string) {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text) || text.startsWith('0000')) return
  const day = Date.parse(text + 'T00:00:00Z') / dayMs
  if (Number.isFinite(day) && iso(day) === text) return day
}

const earliest = parse('0001-01-01')!
const latest = parse('9999-12-31')!

export { parse, earliest, latest, dayMs, iso }
export type Period = 'date' | 'week' | 'month' | 'quarter' | 'year'

const two = (n: number) => String(n).padStart(2, '0')
const four = (n: number) => String(n).padStart(4, '0')
// ISO weeks start on Monday. Their Thursday determines the week-year.
// 1970-01-01 was a Thursday, so every Thursday is an exact multiple of seven days.
const weekOf = (day: number) => Math.floor((day + 3) / 7)
const firstWeek = (year: number) => weekOf(parse(four(year) + '-01-04')!)
export const thursday = (week: number) => new Date(week * 7 * dayMs)

/** Consecutive integer indices keep comparisons and range lengths correct across year boundaries. */
export function periodOf(kind: Period, day: number) {
  if (kind === 'date') return day
  if (kind === 'week') return weekOf(day)
  const date = new Date(day * dayMs)
  const year = date.getUTCFullYear()
  if (kind === 'year') return year
  const month = year * 12 + date.getUTCMonth()
  return kind === 'month' ? month : Math.floor(month / 3)
}

export function formatPeriod(kind: Period, n: number) {
  switch (kind) {
    case 'date':
      return iso(n)
    case 'year':
      return four(n)
    case 'quarter':
      return four(Math.floor(n / 4)) + '-Q' + ((n % 4) + 1)
    case 'month':
      return four(Math.floor(n / 12)) + '-' + two((n % 12) + 1)
    case 'week': {
      const year = thursday(n).getUTCFullYear()
      return four(year) + '-W' + two(n - firstWeek(year) + 1)
    }
  }
}

export function parsePeriod(kind: Period, text?: string) {
  if (kind === 'date') return parse(text)
  if (!text || !/^\d{4}/.test(text)) return
  const year = Number(text.slice(0, 4))
  if (!year) return
  let n = year
  if (kind === 'month') n = year * 12 + Number(text.slice(5)) - 1
  if (kind === 'quarter') n = year * 4 + Number(text.slice(6)) - 1
  if (kind === 'week') n = firstWeek(year) + Number(text.slice(6)) - 1
  if (
    Number.isInteger(n) &&
    n >= periodOf(kind, earliest) &&
    n <= periodOf(kind, latest) &&
    formatPeriod(kind, n) === text
  )
    return n
}

function dateUnit(mode: string) {
  const kind = mode === 'dates' ? 'date' : mode.replace(/range$/, '')
  if (
    kind === 'date' ||
    kind === 'datetime' ||
    kind === 'week' ||
    kind === 'month' ||
    kind === 'quarter' ||
    kind === 'year'
  )
    return kind
}

// Read imported timestamps in their recorded calendar, without a timezone conversion.
// Validation for user-edited values below deliberately accepts fewer input formats.
const timestamp =
  /^(\d{4}-\d{2}-\d{2})(?:[ T]((?:[01]\d|2[0-3]):[0-5]\d)(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)?)?$/

export function datePart(raw: string, mode: string): string {
  const kind = dateUnit(mode)
  if (!kind) return ''
  const text = raw.trim()
  const match = timestamp.exec(text.replaceAll('/', '-'))
  if (!match) return kind !== 'datetime' && parsePeriod(kind, text) !== undefined ? text : ''
  const day = parse(match[1])
  if (day === undefined) return ''
  if (kind === 'datetime') return match[1] + 'T' + (match[2] ?? '00:00')
  return formatPeriod(kind, periodOf(kind, day))
}

export function validPeriodValue(mode: string, value: string): boolean {
  const kind = dateUnit(mode)
  if (!kind || !value) return false
  if (mode === 'dates') {
    const dates = value.split(/[,，、]/).map((s) => s.trim())
    return new Set(dates).size === dates.length && dates.every((s) => parse(s) !== undefined)
  }
  const range = mode.endsWith('range')
  const parts = range ? value.split(/\s*~\s*/) : [value]
  if (parts.length !== (range ? 2 : 1)) return false
  if (
    !parts.every((s) =>
      kind === 'datetime'
        ? s.length === 16 && !!timestamp.exec(s) && parse(s.slice(0, 10)) !== undefined
        : parsePeriod(kind, s) !== undefined,
    )
  )
    return false
  return !range || parts[0].replace(' ', 'T') <= parts[1].replace(' ', 'T')
}

/** Inclusive intersection, including single timestamps and lists of selected days. */
export function matchesPeriod(mode: string, actual: string, query: string): boolean {
  if (!query.trim()) return true
  function intervals(text: string) {
    const result: [string, string][] = []
    for (const item of mode === 'dates' ? text.split(/[,，、]/) : [text]) {
      const parts = item.split(/[~～至—]| - | \/ /)
      if (parts.length > 2) return []
      const start = datePart(parts[0], mode)
      const end = parts.length === 1 ? start : datePart(parts[1], mode)
      if (!start || !end || start > end) return []
      result.push([start, end])
    }
    return result
  }
  const filters = intervals(query)
  return intervals(actual).some(([a, b]) => filters.some(([from, to]) => a <= to && from <= b))
}
