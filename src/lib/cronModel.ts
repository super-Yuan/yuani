export type CronRule = {
  fields: string[]
  minutes: number[]
  hours: number[]
  days: number[]
  months: number[]
  weekdays: number[]
}

const labels = ['分钟', '小时', '日期', '月份', '星期']
const bounds = [
  [0, 59],
  [0, 23],
  [1, 31],
  [1, 12],
  [0, 7],
]
const weekdays = ['日', '一', '二', '三', '四', '五', '六']
const two = (n: number) => String(n).padStart(2, '0')

function parseField(raw: string, index: number) {
  const [min, max] = bounds[index]
  const label = labels[index]
  const values = new Set<number>()
  for (const item of raw.split(',')) {
    const match = /^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/.exec(item)
    if (!match || (match[1] === '*' && match[2]))
      throw Error(label + '格式有误，可使用数字、*、逗号、范围和步长。')
    const wildcard = match[1] === '*'
    const start = wildcard ? min : Number(match[1])
    const end = match[2] ? Number(match[2]) : wildcard || match[3] ? max : start
    const step = match[3] ? Number(match[3]) : 1
    if (start < min || start > max || end < min || end > max)
      throw Error(label + '应在 ' + min + ' 至 ' + max + ' 之间。')
    if (end < start) throw Error(label + '范围的结束值不能小于起始值。')
    if (step < 1 || step > max - min + 1)
      throw Error(label + '步长应在 1 至 ' + (max - min + 1) + ' 之间。')
    for (let n = start; n <= end; n += step) values.add(index === 4 && n === 7 ? 0 : n)
  }
  return [...values].sort((a, b) => a - b)
}

export function parseCron(expression: string): CronRule {
  if (expression.length > 256) throw Error('表达式不能超过 256 个字符。')
  const fields = expression.trim().split(/\s+/)
  if (fields.length !== 5) throw Error('请按分钟、小时、日期、月份、星期填写五段表达式。')
  const [minutes, hours, days, months, weekdays] = fields.map(parseField)
  const maxDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (fields[4] === '*' && !months.some((month) => days.some((day) => day <= maxDays[month - 1])))
    throw Error('所选月份没有匹配的日期，请调整日期或月份。')
  return { fields, minutes, hours, days, months, weekdays }
}

export function describeCron(value: string | CronRule) {
  const rule = typeof value === 'string' ? parseCron(value) : value
  const {
    fields: [minute, hour, day, month, week],
    minutes,
    hours,
    days,
    months,
    weekdays: weekDays,
  } = rule
  const monthly = month === '*' ? (day === '*' ? '' : '每月') : months.join('、') + ' 月'
  const dates = day === '*' ? '' : days.join('、') + ' 日'
  const weekKey = weekDays.join(',')
  const weekly =
    week === '*'
      ? ''
      : weekKey === '1,2,3,4,5'
        ? '周一至周五'
        : weekKey === '0,6'
          ? '每周六、周日'
          : weekDays.map((n) => '周' + weekdays[n]).join('、')
  const when = [monthly, [dates, weekly].filter(Boolean).join(' 或 ')].filter(Boolean).join(' ')
  let time: string
  if (hour === '*' && minute === '*') time = '每分钟'
  else if (hour === '*' && /^\*\/\d+$/.test(minute))
    time = '每小时从第 0 分起，每 ' + Number(minute.slice(2)) + ' 分钟'
  else if (hour === '*') time = '每小时第 ' + minutes.join('、') + ' 分'
  else if (hours.length * minutes.length <= 8) {
    time = hours.flatMap((h) => minutes.map((m) => two(h) + ':' + two(m))).join('、')
  } else {
    const hoursText = /^\*\/\d+$/.test(hour)
      ? '每 ' + hour.slice(2) + ' 小时'
      : hours.join('、') + ' 时'
    time = hoursText + (minute === '*' ? '的每一分钟' : '的第 ' + minutes.join('、') + ' 分')
  }
  return [when || (hour === '*' ? '' : '每天'), time, '执行'].filter(Boolean).join(' ')
}

export function nextCronDates(value: string | CronRule, from = new Date(), count = 3): Date[] {
  const rule = typeof value === 'string' ? parseCron(value) : value
  if (!Number.isFinite(from.getTime())) throw Error('预览起点不是有效的日期。')
  const limit = Number.isFinite(count) ? Math.min(10, Math.max(0, Math.trunc(count))) : 3
  const result: Date[] = []
  const cursor = new Date(from)
  cursor.setHours(12, 0, 0, 0)
  const endYear = cursor.getFullYear() + 60
  const both = rule.fields[2] !== '*' && rule.fields[4] !== '*'
  // Walk calendar days, not fixed 24-hour intervals. A leap-day-only schedule can
  // require more than 40 years to supply ten upcoming occurrences.
  while (cursor.getFullYear() <= endYear && result.length < limit) {
    const matchesDate = rule.days.includes(cursor.getDate())
    const matchesWeek = rule.weekdays.includes(cursor.getDay())
    const matches = both ? matchesDate || matchesWeek : matchesDate && matchesWeek
    if (matches && rule.months.includes(cursor.getMonth() + 1)) {
      for (const hour of rule.hours) {
        for (const minute of rule.minutes) {
          const instant = new Date(cursor)
          instant.setHours(hour, minute, 0, 0)
          // Ignore missing wall-clock times on spring transitions. Date chooses
          // the first occurrence when the local clock repeats an hour.
          if (
            instant.getDate() !== cursor.getDate() ||
            instant.getHours() !== hour ||
            instant.getMinutes() !== minute ||
            instant <= from
          )
            continue
          result.push(instant)
          if (result.length === limit) return result
        }
      }
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  if (limit && !result.length) throw Error('未找到有效的触发时间，请检查表达式。')
  return result
}
