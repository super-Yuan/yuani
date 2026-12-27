import {
  Fragment,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
} from 'react'

type SliderBaseProps = Omit<
  ComponentPropsWithRef<'input'>,
  | 'children'
  | 'type'
  | 'role'
  | 'min'
  | 'max'
  | 'step'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'size'
  | 'readOnly'
  | 'list'
> & {
  min?: number
  max?: number
  step?: number
  vertical?: boolean
}

type Pair = readonly [number, number]
export type SliderProps = SliderBaseProps &
  (
    | {
        mode?: 'single'
        value?: number
        defaultValue?: number
        onChange?: (value: number) => void
        labels?: never
      }
    | {
        mode: 'range'
        value?: Pair
        defaultValue?: Pair
        onChange?: (value: [number, number]) => void
        labels?: readonly [string, string]
      }
  )

// Keep the visible amount and the native form value aligned at decimal and uneven steps.
function snap(raw: number, min: number, max: number, step: number) {
  const bounded = Number.isFinite(raw) ? Math.min(max, Math.max(min, raw)) : min
  const ticks = Math.round(Number(((bounded - min) / step).toPrecision(14)))
  const last = Math.floor(Number(((max - min) / step).toPrecision(14)))
  const value = min + Math.min(last, ticks) * step
  return Math.min(max, Math.max(min, Number(value.toPrecision(14))))
}

export function Slider({
  mode,
  min = 0,
  max = 100,
  step = 1,
  vertical = false,
  value,
  defaultValue,
  onChange,
  labels,
  form,
  ref,
  className,
  style,
  hidden,
  dir,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: SliderProps) {
  const control = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => control.current!, [])
  const low = Number.isFinite(min) ? min : 0
  const high = Math.max(low, Number.isFinite(max) ? max : 100)
  const increment = Number.isFinite(step) && step > 0 ? step : 1
  const [local, update] = useState(defaultValue)
  const range = mode === 'range'
  const raw = value ?? local
  const first = snap(typeof raw === 'number' ? raw : (raw?.[0] ?? low), low, high, increment)
  const last = snap(typeof raw === 'number' ? high : (raw?.[1] ?? high), low, high, increment)
  const values = range ? [Math.min(first, last), Math.max(first, last)] : [first]
  const percent = (n: number) => (high > low ? ((n - low) / (high - low)) * 100 : 0)
  const start = range ? percent(values[0]) : 0
  const end = percent(range ? values[1] : first)
  const length = end - start + '%'
  // Split the two native hit areas halfway between the thumb centers (9px inset).
  const split = (start + end) / 200
  const trackStyle = range
    ? ({ ...style, '--yuani-slider-split': 'calc((100% - 18px) * ' + split + ' + 9px)' } as CSSProperties)
    : style

  function change(input: HTMLInputElement, index: number) {
    const next = snap(input.valueAsNumber, low, high, increment)
    const bounded = !range ? next : index ? Math.max(values[0], next) : Math.min(values[1], next)
    // A controlled parent can decline a change. Keep both native form values in sync.
    input.valueAsNumber = value === undefined ? bounded : values[index]
    if (bounded === values[index]) return
    if (mode === 'range') {
      const pair: [number, number] = index ? [values[0], bounded] : [bounded, values[1]]
      if (value === undefined) update(pair)
      onChange?.(pair)
    } else {
      if (value === undefined) update(bounded)
      onChange?.(bounded)
    }
  }

  useLayoutEffect(() => {
    const parent = control.current!.form
    function reset() {
      update(defaultValue)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  return (
    <span
      className={['yuani-slider', className].filter(Boolean).join(' ')}
      data-mode={mode}
      data-vertical={vertical || undefined}
      role={range ? 'group' : undefined}
      aria-label={range ? label : undefined}
      aria-labelledby={range ? labelledBy : undefined}
      style={trackStyle}
      hidden={hidden}
      dir={dir}
    >
      {values.map((current, index) => (
        <Fragment key={index}>
          <input
            {...props}
            id={index ? undefined : props.id}
            autoFocus={index ? undefined : props.autoFocus}
            ref={index ? undefined : control}
            form={form}
            type="range"
            min={low}
            max={high}
            step={increment}
            value={current}
            aria-label={range ? (labels?.[index] ?? (label ?? '') + (index ? '上限' : '下限')) : label}
            aria-labelledby={range ? undefined : labelledBy}
            aria-orientation={vertical ? 'vertical' : props['aria-orientation']}
            aria-valuemin={range && index ? values[0] : props['aria-valuemin']}
            aria-valuemax={range && !index ? values[1] : props['aria-valuemax']}
            onChange={(e) => change(e.currentTarget, index)}
          />
          <span className="yuani-slider-track" aria-hidden>
            {index === 0 && (
              <span
                className="yuani-slider-fill"
                style={
                  vertical
                    ? { height: length, bottom: start + '%' }
                    : { width: length, marginInlineStart: start + '%' }
                }
              />
            )}
            <span
              className="yuani-slider-grip"
              style={
                vertical
                  ? { bottom: percent(current) + '%' }
                  : { insetInlineStart: percent(current) + '%' }
              }
            />
          </span>
        </Fragment>
      ))}
    </span>
  )
}
