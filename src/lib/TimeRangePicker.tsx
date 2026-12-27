import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { ChevronDown, Clock3 } from 'lucide-react'
import { anchorPopover } from './popover.ts'
import type { TimePickerProps } from './TimePicker.tsx'

export type TimeRange = [string, string]
export type TimeRangePickerProps = Omit<TimePickerProps, 'name' | 'value' | 'defaultValue' | 'onChange'> & {
  name?: string | readonly [string, string]
  value?: readonly [string, string] | null
  defaultValue?: readonly [string, string] | null
  onChange?: (range: TimeRange | null) => void
  allowOvernight?: boolean
}

const hours = Array.from({ length: 24 }, (_, i) => i)
const pad = (n: number) => String(n).padStart(2, '0')
const clock = (n: number) => pad(Math.floor(n / 60)) + ':' + pad(n % 60)
function parse(text?: string) {
  if (!text || !/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return
  return Number(text.slice(0, 2)) * 60 + Number(text.slice(-2))
}
function nearest(values: number[], n: number) {
  return values.reduce((a, b) => (Math.abs(n - b) < Math.abs(n - a) ? b : a), values[0] ?? 0)
}
function duration(minutes: number, t: (key: string) => string) {
  return [
    minutes >= 60 && Math.floor(minutes / 60) + ' ' + t('小时'),
    minutes % 60 > 0 && (minutes % 60) + ' ' + t('分钟'),
  ]
    .filter(Boolean)
    .join(' ')
}

export function TimeRangePicker({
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
  minuteStep = 1,
  allowOvernight = false,
  disabled,
  clearable = true,
  placeholder: placeholderProp,
  'aria-invalid': invalid,
  'aria-describedby': description,
  ...label
}: TimeRangePickerProps) {
  const { t, timeZone } = useYuaniLocale()
  const placeholder = placeholderProp ?? t('选择时间范围')
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  useImperativeHandle(ref, () => trigger.current!, [])
  const [local, setLocal] = useState(defaultValue)
  const [visible, setVisible] = useState(false)
  const [part, setPart] = useState(0)
  const [draft, setDraft] = useState<[number, number]>()
  const step = Number.isInteger(minuteStep) && minuteStep > 0 && minuteStep <= 60 ? minuteStep : 1
  const low = parse(min) ?? 0
  const high = parse(max) ?? 1439
  const { minutes, byHour, enabledHours, slots } = useMemo(() => {
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)
    const byHour = hours.map((h) => minutes.filter((m) => h * 60 + m >= low && h * 60 + m <= high))
    const enabledHours = hours.filter((h) => byHour[h].length)
    const slots = enabledHours.flatMap((h) => byHour[h].map((m) => h * 60 + m))
    return { minutes, byHour, enabledHours, slots }
  }, [step, low, high])
  const blocked = disabled || slots.length < 2
  const open = visible && !blocked
  const range = value === undefined ? local : value
  const first = parse(range?.[0])
  const last = parse(range?.[1])
  const valid =
    first !== undefined &&
    last !== undefined &&
    slots.includes(first) &&
    slots.includes(last) &&
    (last > first || (allowOvernight && last < first))
  const text = range ? range[0] + (valid && last < first ? ' – ' + t('次日') + ' ' : ' – ') + range[1] : ''

  // Keep both endpoints editable, including temporarily reversed or equal drafts.
  const start = nearest(slots, draft?.[0] ?? first ?? low)
  const end = nearest(slots, draft?.[1] ?? last ?? high)
  const overnight = allowOvernight && end < start
  const total = end - start + (overnight ? 1440 : 0)
  const message =
    total > 0
      ? t('时长') + ' ' + duration(total, t)
      : end === start
        ? t('开始与结束时间不能相同')
        : t('结束时间须晚于开始时间')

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
    const el = panel.current!
    if (!open) {
      if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) el.hidePopover()
      setVisible(false)
      // Preserve the closing panel during its exit transition. A fresh open recenters each column.
      for (const rail of el.querySelectorAll<HTMLElement>('.yuani-time-column')) delete rail.dataset.row
      return
    }
    return anchorPopover(trigger.current!, el, () => setVisible(false), { width: 344, fixedHeight: 332 })
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const active = panel.current!.querySelectorAll<HTMLButtonElement>('[aria-selected="true"]')
    active[part]?.focus({ preventScroll: true })
    // Keep scrolling local to the four rails, including when inside a dialog.
    active.forEach((item) => {
      const rail = item.parentElement!
      const top = item.offsetTop
      const bottom = top + item.offsetHeight
      const nearby = Math.abs(Number(rail.dataset.row) - top) < item.offsetHeight * 3
      rail.toggleAttribute('data-tracking', nearby)
      rail.dataset.row = String(top)
      rail.style.setProperty('--yuani-option-y', top + 'px')
      rail.style.setProperty('--yuani-option-height', item.offsetHeight + 'px')
      if (!nearby) rail.scrollTop = top - (rail.clientHeight - item.offsetHeight) / 2
      else if (top < rail.scrollTop) rail.scrollTop = top
      else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight
    })
  }, [open, part, start, end])

  function show() {
    const from = nearest(slots, first ?? clockParts(timeZone).minute)
    const a = first === undefined ? Math.min(from, slots[slots.length - 2]) : from
    const b = nearest(slots, last ?? a + 60)
    setDraft([a, b])
    setPart(0)
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: TimeRange | null) {
    if (!open || (next && total <= 0)) return
    close()
    if (next?.[0] === range?.[0] && next?.[1] === range?.[1]) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  function column(index: number) {
    const starting = index < 2
    const time = starting ? start : end
    const h = Math.floor(time / 60)
    const m = time % 60
    const isHour = index % 2 === 0
    const options = isHour ? hours : minutes
    const enabled = isHour ? enabledHours : byHour[h]
    const current = isHour ? h : m
    function move(n: number) {
      const next = isHour ? n * 60 + nearest(byHour[n], m) : h * 60 + n
      setPart(index)
      setDraft(starting ? [next, end] : [start, next])
    }
    function navigate(e: KeyboardEvent<HTMLSpanElement>) {
      if (!open || e.ctrlKey || e.altKey || e.metaKey) return
      const at = enabled.indexOf(current)
      switch (e.key) {
        case 'ArrowLeft':
          setPart(Math.max(0, index - 1))
          break
        case 'ArrowRight':
          setPart(Math.min(3, index + 1))
          break
        case 'ArrowDown':
          move(enabled[at + 1] ?? enabled[0])
          break
        case 'ArrowUp':
          move(enabled[at - 1] ?? enabled.at(-1)!)
          break
        case 'Home':
          move(enabled[0])
          break
        case 'End':
          move(enabled.at(-1)!)
          break
        case 'Enter':
          commit([clock(start), clock(end)])
          break
        default:
          return
      }
      e.preventDefault()
      e.stopPropagation()
    }
    return (
      <span
        className="yuani-time-column"
        role="listbox"
        aria-label={t((starting ? '开始' : '结束') + (isHour ? '小时' : '分钟'))}
        onKeyDown={navigate}
      >
        {options.map((n) => (
          <button
            key={n}
            type="button"
            role="option"
            aria-selected={n === current}
            aria-label={pad(n) + ' ' + t(isHour ? '时' : '分')}
            disabled={!enabled.includes(n)}
            tabIndex={n === current ? 0 : -1}
            onFocus={() => setPart(index)}
            onClick={() => move(n)}
          >
            {pad(n)}
          </button>
        ))}
      </span>
    )
  }

  return (
    <span
      className={['yuani-select', 'yuani-time', 'yuani-time-range', className].filter(Boolean).join(' ')}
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
        aria-invalid={invalid ?? (!!range && !valid)}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            e.stopPropagation()
            show()
          }
        }}
      >
        <Clock3 size={16} aria-hidden />
        <span className="yuani-select-value" data-empty={!range || undefined} key={text} id={uid + '-value'}>
          {text || placeholder}
        </span>
        <ChevronDown className="yuani-select-arrow" size={16} aria-hidden />
      </button>
      {name &&
        valid &&
        range &&
        (typeof name === 'string' ? [name, name] : name).map((key, i) => (
          <input type="hidden" key={i} name={key} form={form} value={range[i]} disabled={blocked} />
        ))}
      <span
        ref={panel}
        id={uid}
        role="dialog"
        aria-label={t('选择时间范围')}
        popover="manual"
        className="yuani-select-popup yuani-time-panel yuani-time-range-panel"
        data-open={open || undefined}
        inert={!open}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {draft && (
          <>
            <span className="yuani-time-caption">
              <span>
                {t('开始')}
                <strong key={start}>{clock(start)}</strong>
              </span>
              <span>
                {t(overnight ? '次日结束' : '结束')}
                <strong key={end}>{clock(end)}</strong>
              </span>
            </span>
            <span className="yuani-time-columns">
              {column(0)}
              {column(1)}
              {column(2)}
              {column(3)}
            </span>
            <span role="status" className="yuani-time-summary" data-invalid={total <= 0 || undefined}>
              <span key={message}>{message}</span>
            </span>
            <span className="yuani-time-actions">
              {clearable && (
                <button type="button" disabled={!range} onClick={() => commit(null)}>
                  {t('清空')}
                </button>
              )}
              <button type="button" onClick={close}>
                {t('取消')}
              </button>
              <button type="button" disabled={total <= 0} onClick={() => commit([clock(start), clock(end)])}>
                {t('确定')}
              </button>
            </span>
          </>
        )}
      </span>
    </span>
  )
}
