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
  marks?: Readonly<Record<number, string | number>>
  showStops?: boolean
  showTooltip?: boolean | 'always'
  formatTooltip?: (value: number) => string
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
        minRange?: never
        onChangeEnd?: (value: number) => void
      }
    | {
        mode: 'range'
        value?: Pair
        defaultValue?: Pair
        onChange?: (value: [number, number]) => void
        labels?: readonly [string, string]
        minRange?: number
        onChangeEnd?: (value: [number, number]) => void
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
  minRange = 0,
  marks,
  showStops = false,
  showTooltip = false,
  formatTooltip,
  onChangeEnd,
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
  const ceiling = snap(high, low, high, increment)
  const distance = Number.isFinite(minRange) ? Math.max(0, minRange) : 0
  const gap = range ? Math.min(ceiling - low, Math.ceil(Number((distance / increment).toPrecision(14))) * increment) : 0
  const lower = snap(Math.min(first, last, ceiling - gap), low, high, increment)
  const upper = snap(Math.max(first, last, lower + gap), low, high, increment)
  const values = range ? [lower, upper] : [first]
  const upperLimit = snap(upper - gap, low, high, increment)
  const lowerLimit = snap(lower + gap, low, high, increment)
  const ticks = Math.round((ceiling - low) / increment)
  const stops = showStops && ticks > 1 && ticks <= 100 ? ticks - 1 : 0
  const markers = Object.entries(marks ?? {})
    .map(([key, text]) => ({ n: Number(key), text }))
    .filter(({ n }) => Number.isFinite(n) && n >= low && n <= high)
    .sort((a,b) => a.n - b.n)
  const pending = useRef<number | [number, number] | null>(null)
  const markLayer = useRef<HTMLSpanElement>(null)
  const percent = (n: number) => (high > low ? ((n - low) / (high - low)) * 100 : 0)
  const start = range ? percent(values[0]) : 0
  const end = percent(range ? values[1] : first)
  const length = end - start + '%'
  // Split the two native hit areas halfway between the thumb centers (9px inset).
  const split = (start + end) / 200
  const trackStyle = range
    ? ({ ...style, '--yuani-slider-split': 'calc((100% - 18px) * ' + split + ' + 9px)' } as CSSProperties)
    : style

  const position = (n: number) => vertical
    ? { bottom: n + '%' }
    : { insetInlineStart: n + '%' }
  const anchor = (n: number) => ({ ...position(n), '--ys-anchor': n + '%' } as CSSProperties & { '--ys-anchor': string })
  const formatted = values.map(n => formatTooltip?.(n) ?? String(n))
  const center = range ? (start + end) / 2 : end

  // Native change fires once after a pointer drag or a keyboard adjustment.
  useLayoutEffect(() => {
    const owner = control.current?.parentElement
    function finish() {
      const next = pending.current
      pending.current = null
      if (next === null) return
      if (mode === 'range') {
        if (Array.isArray(next)) onChangeEnd?.(next)
      } else if (typeof next === 'number') onChangeEnd?.(next)
    }
    owner?.addEventListener('change', finish)
    owner?.addEventListener('focusout', finish)
    return () => {
      owner?.removeEventListener('change', finish)
      owner?.removeEventListener('focusout', finish)
    }
  }, [mode, onChangeEnd])

  // Keep the two end labels visible and skip intermediate labels that overlap.
  useLayoutEffect(() => {
    const layer = markLayer.current
    if (!layer) return
    function fit() {
      const labels = Array.from(layer!.querySelectorAll<HTMLElement>('small'))
      const used: DOMRect[] = []
      const last = labels.pop()
      if (last) labels.splice(1, 0, last)
      for (const el of labels) {
        const rect = el.getBoundingClientRect()
        const collide = used.some(r => vertical
          ? rect.bottom + 3 > r.top && rect.top < r.bottom + 3
          : rect.right + 6 > r.left && rect.left < r.right + 6)
        el.style.visibility = collide ? 'hidden' : ''
        if (!collide) used.push(rect)
      }
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(layer)
    return () => observer.disconnect()
  }, [marks, low, high, vertical, dir])

  function change(input: HTMLInputElement, index: number) {
    const next = snap(input.valueAsNumber, low, high, increment)
    const bounded = !range ? next : index ? Math.max(lowerLimit, next) : Math.min(upperLimit, next)
    // A controlled parent can decline a change. Keep both native form values in sync.
    input.valueAsNumber = value === undefined ? bounded : values[index]
    if (bounded === values[index]) return
    if (mode === 'range') {
      const pair: [number, number] = index ? [values[0], bounded] : [bounded, values[1]]
      pending.current = pair
      if (value === undefined) update(pair)
      onChange?.(pair)
    } else {
      pending.current = bounded
      if (value === undefined) update(bounded)
      onChange?.(bounded)
    }
  }

  useLayoutEffect(() => {
    const parent = control.current!.form
    function reset(e: Event) {
      pending.current = null
      queueMicrotask(() => { if (!e.defaultPrevented) update(defaultValue) })
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  return (
    <span
      className={['yuani-slider', className].filter(Boolean).join(' ')}
      data-mode={mode}
      data-marks={markers.length || undefined}
      data-tooltip={showTooltip === 'always' ? 'always' : showTooltip ? 'auto' : undefined}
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
            aria-valuetext={props['aria-valuetext'] ?? (formatTooltip ? formatted[index] : undefined)}
            aria-valuemin={range && index ? lowerLimit : props['aria-valuemin']}
            aria-valuemax={range && !index ? upperLimit : props['aria-valuemax']}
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
            {index === 0 && stops > 0 && Array.from({ length: stops }, (_, i) => (
              <span key={i} className="yuani-slider-stop" style={position(percent(low + (i + 1) * increment))} />
            ))}
            {index === 0 && markers.length > 0 && (
              <span ref={markLayer} className="yuani-slider-marks">
                {markers.map(({n, text}, i) => (
                  <span key={i} style={anchor(percent(n))} data-active={n >= (range ? lower : low) && n <= values[values.length - 1] || undefined}>
                    <small>{text}</small>
                  </span>
                ))}
              </span>
            )}
            {index === 0 && showTooltip && (
              <span className="yuani-slider-tip" style={anchor(center)}>
                {formatted.join(' – ')}
              </span>
            )}
            <span
              className="yuani-slider-grip"
              style={position(percent(current))}
            />
          </span>
        </Fragment>
      ))}
    </span>
  )
}
