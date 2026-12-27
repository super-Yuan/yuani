import { useState, type KeyboardEvent } from 'react'
import { CalendarX2, Check } from 'lucide-react'
import { TimeVariantPopup, type VariantField } from './timeVariantPopup.tsx'
import { canBook, slotChoices, type TimeSlotOption } from './timeVariantValues.ts'

export type { TimeSlotOption } from './timeVariantValues.ts'
export type TimeSlotsProps = VariantField & {
  options: readonly (TimeSlotOption | string)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  clearable?: boolean
}

function availability(option: TimeSlotOption) {
  if (option.disabled) return option.hint || '暂停预约'
  if (!canBook(option)) return '已满'
  return option.remaining != null ? '余 ' + option.remaining + ' 位' : option.hint
}

// Use rendered rows so arrow navigation adapts to narrow and grouped grids.
// Disabled cells remain visible but never receive keyboard focus.
function navigate(event: KeyboardEvent<HTMLSpanElement>) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const keys = ['Home', 'End', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']
  if (!keys.includes(event.key)) return
  const list = event.currentTarget
  const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('button:enabled'))
  const at = buttons.findIndex((button) => button === event.target)
  if (at < 0) return
  event.preventDefault()
  event.stopPropagation()
  let next = buttons[at]
  if (event.key === 'Home') next = buttons[0]
  else if (event.key === 'End') next = buttons[buttons.length - 1]
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const forward = (event.key === 'ArrowRight') !== (getComputedStyle(list).direction === 'rtl')
    next = buttons[(at + (forward ? 1 : -1) + buttons.length) % buttons.length]
  } else {
    const below = event.key === 'ArrowDown'
    const candidates = buttons.filter((button) =>
      below ? button.offsetTop > next.offsetTop : button.offsetTop < next.offsetTop,
    )
    const row = (below ? candidates[0] : candidates.at(-1))?.offsetTop
    const from = next.offsetLeft
    const sameRow = candidates.filter((button) => button.offsetTop === row)
    if (sameRow.length)
      next = sameRow.reduce((a, b) =>
        Math.abs(a.offsetLeft - from) <= Math.abs(b.offsetLeft - from) ? a : b,
      )
  }
  next.focus({ preventScroll: true })
  next.scrollIntoView({ block: 'nearest' })
}

export function TimeSlots({
  options,
  value,
  defaultValue = '',
  onChange,
  clearable = true,
  placeholder = '选择预约时段',
  ...field
}: TimeSlotsProps) {
  const [local, setLocal] = useState(defaultValue)
  const [cursor, move] = useState('')
  const current = value ?? local
  const { sections, byValue, available } = slotChoices(options)
  const selected = byValue.get(current)
  const invalid = !!current && (!selected || !canBook(selected))
  const active = available.find((option) => option.value === cursor) ?? available[0]
  const text = (selected?.label || current) + (invalid ? ' · 不可预约' : '')
  function choose(next: string, close: () => void) {
    if (field.disabled || (next && !available.some((option) => option.value === next))) return
    close()
    if (next === current) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  return (
    <TimeVariantPopup
      {...field}
      kind="slots"
      placeholder={placeholder}
      text={text}
      invalid={invalid}
      submission={current}
      reset={() => setLocal(defaultValue)}
      prepare={() => move(current)}
      renderPanel={(close) => (
        <>
          <span className="yuani-tv-heading">
            <strong>预约时段</strong>
            <span role="status">
              {available.length ? '可选 ' + available.length + ' 个时段' : '暂无可约时段'}
            </span>
          </span>
          {sections.length > 0 ? (
            <span className="yuani-tv-list" role="listbox" aria-label="预约时段" onKeyDown={navigate}>
              {sections.map(([group, entries]) => (
                <span key={group} className="yuani-tv-group" role="group" aria-label={group || '时段'}>
                  {group && (
                    <span className="yuani-tv-group-name" aria-hidden>
                      {group}
                    </span>
                  )}
                  {entries.map((option) => {
                    const picked = current === option.value && !invalid
                    const info = availability(option)
                    return (
                      <button
                        type="button"
                        role="option"
                        key={option.value}
                        disabled={!canBook(option)}
                        className="yuani-tv-slot"
                        aria-selected={picked}
                        tabIndex={option === active ? 0 : -1}
                        data-start={option === active || undefined}
                        onFocus={() => move(option.value)}
                        onClick={() => choose(option.value, close)}
                      >
                        <span>{option.label || option.value}</span>
                        {info && <small>{info}</small>}
                        {!option.disabled && option.hint && option.hint !== info && (
                          <small>{option.hint}</small>
                        )}
                        {picked && <Check size={13} aria-hidden />}
                      </button>
                    )
                  })}
                </span>
              ))}
            </span>
          ) : (
            <span className="yuani-tv-empty">
              <CalendarX2 size={24} aria-hidden />
              还没有开放预约
            </span>
          )}
          <span className="yuani-time-actions">
            {clearable && (
              <button type="button" disabled={!current} onClick={() => choose('', close)}>
                清空
              </button>
            )}
            <button type="button" data-start={!active || undefined} onClick={close}>
              关闭
            </button>
          </span>
        </>
      )}
    />
  )
}
