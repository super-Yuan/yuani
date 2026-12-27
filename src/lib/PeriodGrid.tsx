import { useYuaniLocale } from './localeContext.ts'
import { useMemo, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { CalendarMonth, type CalendarMonthProps, activeRef, rangePosition } from './calendar.tsx'
import { dayMs, earliest, latest, iso, type Period, periodOf, formatPeriod, thursday } from './dateValues.ts'

export { unit, measure, current } from './dateValues.ts'

// Page a week by the month of its Thursday while keeping its position within that month.
function weekPage(n: number, delta: number) {
  const date = thursday(n)
  const row = Math.floor((date.getUTCDate() - 1) / 7)
  date.setUTCMonth(date.getUTCMonth() + delta, 1)
  const first = Math.ceil(date.getTime() / dayMs / 7)
  date.setUTCMonth(date.getUTCMonth() + 1, 1)
  const last = Math.ceil(date.getTime() / dayMs / 7) - 1
  return { first, last, target: Math.min(last, first + row) }
}

function page(kind: Period, n: number, delta: number) {
  if (kind === 'week') return weekPage(n, delta)
  const size = kind === 'quarter' ? 4 : 12
  const target = n + delta * size
  const first = Math.floor(target / size) * size
  return { first, last: first + size - 1, target }
}

export function PeriodGrid({ kind, ...props }: CalendarMonthProps & { kind: Period }) {
  const { name: language, t, dir } = useYuaniLocale()
  const chinese = language.startsWith('zh')
  const monthFormat = useMemo(
    () =>
      !chinese && kind === 'month'
        ? new Intl.DateTimeFormat(language, { timeZone: 'UTC', month: 'short' })
        : undefined,
    [language, chinese, kind],
  )
  if (kind === 'date') return <CalendarMonth {...props} />
  const { active, activeDay, low, high, today, move, choose, selected, range, preview } = props
  const { first, last } = page(kind, active, 0)
  const columns = kind === 'quarter' ? 2 : kind === 'week' ? 1 : 3
  const title =
    kind === 'week'
      ? chinese
        ? thursday(active).getUTCFullYear() + ' 年 ' + (thursday(active).getUTCMonth() + 1) + ' 月'
        : new Intl.DateTimeFormat(language, { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(
            thursday(active),
          )
      : kind === 'year'
        ? Math.max(1, first) + ' – ' + Math.min(9999, last)
        : Math.floor(active / (kind === 'quarter' ? 4 : 12)) + (chinese ? ' 年' : '')
  const jump = kind === 'week' ? 12 : 10
  const stepLabel = kind === 'week' ? '个月' : kind === 'year' ? '组年份' : '年'

  function arrow(delta: number, label: string, Icon: typeof ChevronLeft) {
    const next = page(kind, active, delta)
    return (
      <button
        type="button"
        aria-label={t(label)}
        disabled={next.last < low || next.first > high}
        onClick={() => move(next.target)}
      >
        <Icon size={16} aria-hidden style={dir === 'rtl' ? { transform: 'scaleX(-1)' } : undefined} />
      </button>
    )
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const step = e.shiftKey ? jump : 1
    let next: number
    switch (e.key) {
      case 'ArrowLeft':
        next = active + (dir === 'rtl' ? 1 : -1)
        break
      case 'ArrowRight':
        next = active + (dir === 'rtl' ? -1 : 1)
        break
      case 'ArrowUp':
        next = active - columns
        break
      case 'ArrowDown':
        next = active + columns
        break
      case 'Home':
        next = first
        break
      case 'End':
        next = last
        break
      case 'PageUp':
        next = page(kind, active, -step).target
        break
      case 'PageDown':
        next = page(kind, active, step).target
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    move(next)
  }
  function cell(n: number) {
    if (n < periodOf(kind, earliest) || n > periodOf(kind, latest)) return <span key={n} role="gridcell" />
    const enabled = n >= low && n <= high
    const band = rangePosition(n, range)
    const code = formatPeriod(kind, n)
    const label =
      kind === 'week'
        ? t('第 {week} 周', { week: Number(code.slice(-2)) })
        : kind === 'quarter'
          ? t('第 {quarter} 季度', { quarter: (n % 4) + 1 })
          : kind === 'month'
            ? (monthFormat?.format(Date.UTC(2000, n % 12, 1)) ?? (n % 12) + 1 + ' 月')
            : code
    const mark = props.marks?.[code]
    const chosen = range && !range.draft ? !!band : n === selected
    const detail =
      kind === 'week'
        ? iso(n * 7 - 3).slice(5) + ' – ' + iso(Math.min(latest, n * 7 + 3)).slice(5)
        : kind === 'quarter'
          ? (n % 4) * 3 + 1 + ' – ' + ((n % 4) * 3 + 3) + (chinese ? ' 月' : '')
          : ''
    return (
      <button
        key={n}
        type="button"
        role="gridcell"
        aria-label={
          (chinese
            ? kind === 'year'
              ? code + ' 年'
              : code.slice(0, 4) + ' 年 ' + label
            : kind === 'year'
              ? code
              : label + ' ' + code.slice(0, 4)) + (detail ? (chinese ? '，' : ', ') + detail : '') + (mark ? (chinese ? '，' : ', ') + mark : '')
        }
        aria-selected={chosen}
        data-mark={mark || undefined}
        aria-current={n === today ? 'date' : undefined}
        data-band={band}
        data-preview={(band && range?.draft) || undefined}
        tabIndex={n === active ? 0 : -1}
        ref={n === active ? activeRef(activeDay) : undefined}
        disabled={!enabled}
        onClick={() => choose(n)}
        onPointerEnter={
          preview
            ? (e) => {
                if (e.pointerType !== 'touch') preview(enabled ? n : undefined)
              }
            : undefined
        }
      >
        {props.renderCell?.({
          value: code, label: String(label), type: kind, selected: chosen, today: n === today,
          adjacent: false, disabled: !enabled, mark,
        }) ?? label}
        {detail && <small>{detail}</small>}
      </button>
    )
  }
  return (
    <>
      <span className="yuani-calendar-nav">
        {arrow(-jump, kind === 'week' ? '上一年' : '向前十' + stepLabel, ChevronsLeft)}
        {arrow(-1, '上一' + stepLabel, ChevronLeft)}
        <strong role="status" aria-atomic="true">
          <span key={first}>{title}</span>
        </strong>
        {arrow(1, '下一' + stepLabel, ChevronRight)}
        {arrow(jump, kind === 'week' ? '下一年' : '向后十' + stepLabel, ChevronsRight)}
      </span>
      <span
        className="yuani-calendar-grid yuani-period-grid"
        data-period={kind}
        role="grid"
        aria-label={title}
        aria-multiselectable={range || preview ? true : undefined}
        onPointerLeave={preview ? () => preview() : undefined}
        onKeyDown={navigate}
      >
        <span role="rowgroup" key={first}>
          {Array.from({ length: (last - first + 1) / columns }, (_, row) => (
            <span role="row" key={row}>
              {Array.from({ length: columns }, (_, column) => cell(first + row * columns + column))}
            </span>
          ))}
        </span>
      </span>
    </>
  )
}
