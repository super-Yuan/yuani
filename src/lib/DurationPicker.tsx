import { useId, useState, type KeyboardEvent } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { TimeVariantPopup, type VariantField } from './timeVariantPopup.tsx'
import { durationLabel, durationParts, durationRules } from './timeVariantValues.ts'

export type DurationPickerProps = VariantField & {
  value?: number | null
  defaultValue?: number | null
  min?: number
  max?: number
  step?: number
  presets?: readonly number[]
  onChange?: (minutes: number) => void
}

const defaults = [15, 30, 45, 60, 90, 120]

export function DurationPicker({
  min,
  max,
  step,
  presets = defaults,
  value,
  defaultValue = null,
  onChange,
  placeholder = '设置时长',
  disabled,
  ...field
}: DurationPickerProps) {
  const uid = useId()
  const [local, setLocal] = useState(defaultValue)
  const [draft, write] = useState<[string, string]>(['0', '00'])
  const current = value === undefined ? local : value
  const rules = durationRules(min, max, step)
  const invalid = current != null && !rules.allowed(current)
  const text =
    current == null
      ? ''
      : !Number.isSafeInteger(current) || current < 0
        ? '无效时长'
        : durationLabel(current)
  const choices = Array.from(new Set(presets.filter(rules.allowed)))
  const total = Number(draft[0]) * 60 + Number(draft[1])
  const error = rules.check(...draft)
  const blocked = disabled || rules.low > rules.high

  function change(part: 0 | 1, raw: string) {
    const edited = raw.normalize('NFKC').trim()
    write(part === 0 ? [edited, draft[1]] : [draft[0], edited])
  }
  function accept(close: () => void) {
    if (blocked || error) return
    close()
    if (total === current) return
    if (value === undefined) setLocal(total)
    onChange?.(total)
  }
  function choose(next: number) {
    write(durationParts(next))
  }
  function partInput(part: 0 | 1, close: () => void) {
    const unit = part === 0 ? '小时' : '分钟'
    const next = rules.move(total, part, 1)
    const previous = rules.move(total, part, -1)
    const digits = /^\d+$/.test(draft[part])
    const amount = digits && Number.isSafeInteger(Number(draft[part])) ? Number(draft[part]) : undefined
    function navigate(event: KeyboardEvent<HTMLInputElement>) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing) return
      if (event.key === 'ArrowUp') choose(next)
      else if (event.key === 'ArrowDown') choose(previous)
      else if (event.key === 'Enter') accept(close)
      else return
      event.preventDefault()
      event.stopPropagation()
    }
    return (
      <span className="yuani-tv-unit">
        <button
          type="button"
          aria-label={'增加' + unit}
          disabled={next === total && !error}
          onClick={() => choose(next)}
        >
          <ChevronUp size={18} aria-hidden />
        </button>
        <label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="spinbutton"
            aria-label={unit}
            aria-valuemin={0}
            aria-valuemax={part === 1 ? 59 : max != null ? Math.floor(rules.high / 60) : undefined}
            aria-valuenow={amount}
            aria-invalid={!!error}
            aria-describedby={uid}
            data-start={part === 0 || undefined}
            value={draft[part]}
            onKeyDown={navigate}
            onChange={(event) => {
              event.stopPropagation()
              change(part, event.currentTarget.value)
            }}
            onFocus={(event) => event.currentTarget.select()}
            onBlur={() => {
              if (part === 1 && digits && Number(draft[1]) < 60) change(1, draft[1].padStart(2, '0'))
            }}
          />
          <span>{unit}</span>
        </label>
        <button
          type="button"
          aria-label={'减少' + unit}
          disabled={previous === total && !error}
          onClick={() => choose(previous)}
        >
          <ChevronDown size={18} aria-hidden />
        </button>
      </span>
    )
  }
  return (
    <TimeVariantPopup
      {...field}
      kind="duration"
      disabled={blocked}
      placeholder={placeholder}
      invalid={invalid}
      text={text}
      submission={current ?? undefined}
      reset={() => setLocal(defaultValue)}
      prepare={() => choose(current != null && !invalid ? current : rules.low)}
      renderPanel={(close) => (
        <>
          <span className="yuani-tv-heading">
            <strong>设置时长</strong>
            <span>步长 {rules.unit} 分钟</span>
          </span>
          <span className="yuani-tv-body">
            <span className="yuani-tv-fields">
              {partInput(0, close)}
              <span aria-hidden>:</span>
              {partInput(1, close)}
            </span>
            {choices.length > 0 && (
              <span className="yuani-tv-presets" role="group" aria-label="常用时长">
                {choices.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    aria-pressed={!error && minutes === total}
                    onClick={() => choose(minutes)}
                  >
                    {durationLabel(minutes)}
                  </button>
                ))}
              </span>
            )}
            <span className="yuani-tv-summary" id={uid} role="status" data-error={!!error || undefined}>
              <span key={error || total}>{error || '共 ' + total + ' 分钟'}</span>
            </span>
          </span>
          <span className="yuani-time-actions">
            <button type="button" onClick={close}>
              取消
            </button>
            <button type="button" disabled={!!error} onClick={() => accept(close)}>
              确定
            </button>
          </span>
        </>
      )}
    />
  )
}
