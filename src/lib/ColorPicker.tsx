import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type PointerEvent,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { anchorPopover } from './popover.ts'

export type ColorPickerProps = Pick<
  ComponentPropsWithRef<'button'>,
  | 'id'
  | 'className'
  | 'style'
  | 'ref'
  | 'form'
  | 'name'
  | 'disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  value?: string
  defaultValue?: string
  presets?: readonly string[]
  onChange?: (hex: string) => void
}

const initial = '#285DEA'
const palette = [initial, '#7257DC', '#C7439B', '#E0445D', '#EB762F', '#EBA51C', '#13AA80', '#108995']
function normalize(raw: string) {
  const text = raw.trim().replace(/^#/, '').toUpperCase()
  if (/^[\dA-F]{6}$/.test(text)) return '#' + text
  if (/^[\dA-F]{3}$/.test(text)) return '#' + text.replace(/./g, '$&$&')
}

type Color = { h: number; s: number; v: number }
// Preserve hue on the grayscale edge so the user can restore saturation by dragging horizontally.
function fromHex(color: string, fallbackHue = 0): Color {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
  const v = Math.max(r, g, b)
  const diff = v - Math.min(r, g, b)
  const arc = v === r ? g - b : v === g ? b - r : r - g
  const h = diff ? ((arc / diff + (v === r ? 0 : v === g ? 2 : 4) + 6) % 6) * 60 : fallbackHue
  return { h, s: v ? diff / v : 0, v }
}
function toHex({ h, s, v }: Color) {
  function channel(offset: number) {
    const k = (offset + h / 60) % 6
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return ('#' + channel(5) + channel(3) + channel(1)).toUpperCase()
}

export function ColorPicker({
  value,
  defaultValue = initial,
  presets = palette,
  onChange,
  name,
  id,
  form,
  ref,
  disabled,
  className,
  style,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...label
}: ColorPickerProps) {
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const plane = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => trigger.current!, [])
  const [local, setLocal] = useState(defaultValue)
  const [visible, show] = useState(false)
  const hex = normalize(value ?? local)
  const current = hex ?? initial
  const [color, setColor] = useState(() => fromHex(current))
  const [draft, edit] = useState(current)
  const saved = normalize(draft)
  const open = visible && !disabled
  const colors = Array.from(new Set(presets.map(normalize).filter((x) => x !== undefined)))

  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function reset() {
      show(false)
      setLocal(defaultValue)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useLayoutEffect(() => {
    const box = panel.current!
    if (!open) {
      if (box.hidePopover && box.matches(':popover-open')) box.hidePopover()
      show(false)
      return
    }
    box.style.removeProperty('max-height')
    const release = anchorPopover(trigger.current!, box, () => show(false), { width: 286, maxHeight: 400 })
    box.scrollTop = 0
    plane.current?.focus({ preventScroll: true })
    return release
  }, [open])

  function load() {
    edit(current)
    setColor(fromHex(current))
    show(true)
  }
  function close() {
    show(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit() {
    if (!open || !saved) return
    close()
    if (saved === hex) return
    if (value === undefined) setLocal(saved)
    onChange?.(saved)
  }
  function choose(next: string) {
    edit(next)
    const parsed = normalize(next)
    if (parsed) setColor(fromHex(parsed, color.h))
  }
  function update(part: Partial<Color>) {
    const next = { ...color, ...part }
    setColor(next)
    edit(toHex(next))
  }
  function paint(e: PointerEvent<HTMLSpanElement>) {
    const bounds = e.currentTarget.getBoundingClientRect()
    const unit = (n: number) => Math.min(1, Math.max(0, n))
    update({
      s: unit((e.clientX - bounds.left) / bounds.width),
      v: 1 - unit((e.clientY - bounds.top) / bounds.height),
    })
  }

  return (
    <span
      className={['yuani-select', 'yuani-color', className].filter(Boolean).join(' ')}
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
        ref={trigger}
        type="button"
        id={id}
        form={form}
        disabled={disabled}
        className="yuani-select-trigger"
        {...label}
        aria-controls={uid}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-invalid={invalid ?? !hex}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : load())}
      >
        <span className="yuani-color-sample" style={{ backgroundColor: current }} aria-hidden />
        <span className="yuani-select-value" id={uid + '-value'} key={current}>
          {current}
        </span>
        <ChevronDown size={16} aria-hidden className="yuani-select-arrow" />
      </button>
      {name && <input type="hidden" form={form} name={name} disabled={disabled || !hex} value={hex ?? ''} />}
      <span
        id={uid}
        role="dialog"
        aria-label="选择颜色"
        ref={panel}
        popover="manual"
        data-open={open || undefined}
        inert={!open}
        className="yuani-select-popup yuani-color-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.target instanceof HTMLInputElement) {
            e.preventDefault()
            e.stopPropagation()
            commit()
          }
        }}
      >
        <span
          className="yuani-color-plane"
          dir="ltr"
          style={{ backgroundColor: 'hsl(' + color.h + ' 100% 50%)' }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            plane.current?.focus({ preventScroll: true })
            e.currentTarget.setPointerCapture(e.pointerId)
            paint(e)
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) paint(e)
          }}
        >
          <input
            ref={plane}
            aria-label="饱和度"
            aria-valuetext={Math.round(color.s * 100) + '%'}
            type="range"
            value={Math.round(color.s * 100)}
            onChange={(e) => update({ s: e.currentTarget.valueAsNumber / 100 })}
          />
          <input
            aria-label="明度"
            aria-valuetext={Math.round(color.v * 100) + '%'}
            type="range"
            value={Math.round(color.v * 100)}
            onChange={(e) => update({ v: e.currentTarget.valueAsNumber / 100 })}
          />
          <span
            className="yuani-color-pin"
            style={{
              left: color.s * 100 + '%',
              top: (1 - color.v) * 100 + '%',
              backgroundColor: toHex(color),
            }}
          />
        </span>
        <span className="yuani-color-hue" dir="ltr">
          <input
            aria-label="色相"
            aria-valuetext={Math.round(color.h) + '°'}
            type="range"
            max={360}
            value={Math.round(color.h)}
            onChange={(e) => update({ h: e.currentTarget.valueAsNumber })}
          />
          <span
            className="yuani-color-pin"
            style={{ left: color.h / 3.6 + '%', backgroundColor: 'hsl(' + color.h + ' 100% 50%)' }}
          />
        </span>
        {colors.length > 0 && (
          <span className="yuani-color-presets" role="group" aria-label="预设颜色">
            {colors.map((item) => (
              <button
                type="button"
                key={item}
                aria-label={'使用 ' + item}
                aria-pressed={saved === item}
                style={{ backgroundColor: item }}
                onClick={() => choose(item)}
              >
                {saved === item && <Check size={15} strokeWidth={3} aria-hidden />}
              </button>
            ))}
          </span>
        )}
        <span className="yuani-color-fields">
          <span className="yuani-color-sample" style={{ backgroundColor: toHex(color) }} aria-hidden />
          <input
            className="yuani-input"
            aria-label="HEX 色值"
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={!saved}
            aria-describedby={!saved ? uid + '-error' : undefined}
            value={draft}
            onChange={(e) => choose(e.target.value)}
          />
          <button className="yuani-button yuani-button--secondary" type="button" onClick={close}>
            取消
          </button>
          <button
            className="yuani-button yuani-button--primary"
            type="button"
            disabled={!saved}
            onClick={commit}
          >
            确定
          </button>
        </span>
        {saved ? (
          <span className="yuani-color-values" aria-hidden>
            <span>色相 {Math.round(color.h)}°</span>
            <span>饱和度 {Math.round(color.s * 100)}%</span>
            <span>明度 {Math.round(color.v * 100)}%</span>
          </span>
        ) : (
          <span id={uid + '-error'} role="status">
            请输入 3 位或 6 位十六进制色值
          </span>
        )}
      </span>
    </span>
  )
}
