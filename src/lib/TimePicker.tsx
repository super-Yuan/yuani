import { useYuaniLocale } from './localeContext.ts'
import { clockParts } from './localeCalendar.ts'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { ChevronDown, Clock3 } from 'lucide-react'
import { anchorPopover } from './popover.ts'

export type TimePickerProps = Pick<
  ComponentPropsWithRef<'button'>,
  | 'id'
  | 'name'
  | 'form'
  | 'ref'
  | 'style'
  | 'className'
  | 'disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  value?: string
  defaultValue?: string
  onChange?: (time: string) => void
  min?: string
  max?: string
  minuteStep?: number
  clearable?: boolean
  placeholder?: string
}

type Part = 'hour' | 'minute'
const hours = Array.from({ length: 24 }, (_, i) => i)
const pad = (n: number) => String(n).padStart(2, '0')
function parse(text?: string) {
  if (!text || !/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return
  return Number(text.slice(0, 2)) * 60 + Number(text.slice(-2))
}
function nearest(values: number[], n: number) {
  return values.reduce((a, b) => (Math.abs(n - b) < Math.abs(n - a) ? b : a), values[0] ?? 0)
}

export function TimePicker({
  id,
  name,
  form,
  ref,
  style,
  className,
  value,
  defaultValue = '',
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
}: TimePickerProps) {
  const { t, timeZone } = useYuaniLocale()
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const activeHour = useRef<HTMLButtonElement>(null)
  const activeMinute = useRef<HTMLButtonElement>(null)
  useImperativeHandle(ref, () => trigger.current!, [])

  const [local, setLocal] = useState(defaultValue)
  const [visible, setVisible] = useState(false)
  const [part, setPart] = useState<Part>('hour')
  const [draft, setDraft] = useState<number>()
  const text = value ?? local
  const selected = parse(text)
  const low = parse(min) ?? 0
  const high = parse(max) ?? 1439
  const step = Number.isInteger(minuteStep) && minuteStep > 0 && minuteStep <= 60 ? minuteStep : 1
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)
  const allowed = (n: number) => n >= low && n <= high
  const enabledHours = hours.filter((h) => minutes.some((m) => allowed(h * 60 + m)))
  const blocked = disabled || !enabledHours.length
  const open = visible && !blocked
  const stale = !!text && (selected === undefined || !allowed(selected) || (selected % 60) % step !== 0)

  // The draft is independent of the submitted field until the user confirms.
  const cursor = Math.max(low, Math.min(high, draft ?? selected ?? low))
  const hour = nearest(enabledHours, Math.floor(cursor / 60))
  const enabledMinutes = minutes.filter((m) => allowed(hour * 60 + m))
  const minute = nearest(enabledMinutes, cursor % 60)
  const time = pad(hour) + ':' + pad(minute)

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
      for (const rail of el.querySelectorAll<HTMLElement>('.yuani-time-column')) {
        delete rail.dataset.row
      }
      setVisible(false)
      return
    }
    el.style.removeProperty('max-height')
    return anchorPopover(trigger.current!, el, () => setVisible(false), { width: 244, minHeight: 200 })
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const focused = part === 'hour' ? activeHour.current : activeMinute.current
    focused?.focus({ preventScroll: true })
    // Scroll just the option rails. Scrolling the parent document can dislodge a nested popup.
    for (const item of [activeHour.current, activeMinute.current]) {
      if (!item) continue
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
    }
  }, [open, part, hour, minute])

  function show() {
    setDraft(selected ?? clockParts(timeZone).minute)
    setPart('hour')
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: string) {
    if (!open) return
    close()
    if (next === text) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  function move(field: Part, n: number) {
    setPart(field)
    setDraft(field === 'hour' ? n * 60 + minute : hour * 60 + n)
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>, field: Part) {
    if (!open || e.ctrlKey || e.altKey || e.metaKey) return
    const values = field === 'hour' ? enabledHours : enabledMinutes
    const index = values.indexOf(field === 'hour' ? hour : minute)
    switch (e.key) {
      case 'ArrowLeft':
        setPart('hour')
        activeHour.current?.focus({ preventScroll: true })
        break
      case 'ArrowRight':
        setPart('minute')
        activeMinute.current?.focus({ preventScroll: true })
        break
      case 'ArrowDown':
        move(field, values[index + 1] ?? values[0])
        break
      case 'ArrowUp':
        move(field, values[index - 1] ?? values.at(-1)!)
        break
      case 'Home':
        move(field, values[0])
        break
      case 'End':
        move(field, values.at(-1)!)
        break
      case 'Enter':
        commit(time)
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  }
  function column(field: Part) {
    const isHour = field === 'hour'
    const options = isHour ? hours : minutes
    const enabled = isHour ? enabledHours : enabledMinutes
    const unit = t(isHour ? '时' : '分')
    return (
      <span
        className="yuani-time-column"
        role="listbox"
        aria-label={t(isHour ? '小时' : '分钟')}
        onKeyDown={(e) => navigate(e, field)}
      >
        {options.map((n) => {
          const active = n === (isHour ? hour : minute)
          return (
            <button
              key={n}
              type="button"
              role="option"
              aria-selected={active}
              aria-label={pad(n) + ' ' + unit}
              disabled={!enabled.includes(n)}
              tabIndex={active ? 0 : -1}
              ref={active ? (isHour ? activeHour : activeMinute) : undefined}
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
      className={['yuani-select', 'yuani-time', className].filter(Boolean).join(' ')}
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
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            e.stopPropagation()
            show()
          }
        }}
      >
        <Clock3 size={16} aria-hidden />
        <span className="yuani-select-value" data-empty={!text || undefined} key={text} id={uid + '-value'}>
          {text || (placeholder ?? t('选择时间'))}
        </span>
        <ChevronDown size={16} aria-hidden className="yuani-select-arrow" />
      </button>
      {name && <input type="hidden" name={name} form={form} value={text} disabled={blocked || stale} />}
      <span
        ref={panel}
        id={uid}
        role="dialog"
        aria-label={t('选择时间')}
        popover="manual"
        className="yuani-select-popup yuani-time-panel"
        data-open={open || undefined}
        inert={!open}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {draft !== undefined && (
          <>
            <span className="yuani-time-caption">
              <span>{t('小时')}</span>
              <strong key={time}>{time}</strong>
              <span>{t('分钟')}</span>
            </span>
            <span className="yuani-time-columns">
              {column('hour')}
              {column('minute')}
            </span>
            <span className="yuani-time-actions">
              {clearable && (
                <button type="button" disabled={!text} onClick={() => commit('')}>
                  {t('清空')}
                </button>
              )}
              <button type="button" onClick={close}>
                {t('取消')}
              </button>
              <button type="button" onClick={() => commit(time)}>
                {t('确定')}
              </button>
            </span>
          </>
        )}
      </span>
    </span>
  )
}
