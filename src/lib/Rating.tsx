import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { Star } from 'lucide-react'

type SharedRatingProps = Pick<
  ComponentPropsWithRef<'span'>,
  | 'id'
  | 'className'
  | 'style'
  | 'dir'
  | 'ref'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  clearable?: boolean
  disabled?: boolean
  readOnly?: boolean
  name?: string
  form?: string
}

type StarRatingProps = SharedRatingProps & {
  mode?: 'stars'
  'aria-valuetext'?: string
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  count?: number
  allowHalf?: boolean
  precision?: 1 | 0.5 | 0.25
  renderIcon?: (index: number, filled: boolean) => ReactNode
  color?: string | ((score: number) => string)
  size?: 'small' | 'medium' | 'large'
  texts?: readonly string[]
  showText?: boolean
  showScore?: boolean
  onHoverChange?: (score: number | null) => void
}

type SurveyRatingProps = SharedRatingProps & {
  mode: 'faces' | 'scale'
  labels?: readonly string[]
  value?: number | null
  defaultValue?: number | null
  onChange?: (value: number | null) => void
}

export type RatingProps = StarRatingProps | SurveyRatingProps

function isSurvey(props: RatingProps): props is SurveyRatingProps {
  return props.mode === 'faces' || props.mode === 'scale'
}

export function Rating(props: RatingProps) {
  if (isSurvey(props)) return <SurveyRating key={props.mode} {...props} />
  return <StarRating {...props} />
}

function useRating<T extends number | null>(
  value: T | undefined,
  defaultValue: T,
  form: string | undefined,
  onChange: ((value: T) => void) | undefined,
) {
  const [local, update] = useState(defaultValue)
  const [preview, highlight] = useState<number>()
  const field = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    const parent = field.current?.form
    function reset() {
      update(defaultValue)
      highlight(undefined)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [defaultValue, form])
  function change(next: T) {
    if (value === undefined) update(next)
    onChange?.(next)
  }
  return {
    field,
    raw: value === undefined ? local : value,
    preview,
    highlight,
    change,
  }
}

function StarRating({
  mode: _,
  value,
  defaultValue = 0,
  onChange,
  count = 5,
  allowHalf = false,
  precision,
  renderIcon,
  color,
  style,
  size = 'medium',
  texts = sentiments,
  showText = false,
  showScore = false,
  onHoverChange,
  clearable = true,
  disabled = false,
  readOnly = false,
  name,
  form,
  className,
  'aria-valuetext': description,
  ...props
}: StarRatingProps) {
  const { field, raw, preview, highlight, change } = useRating(value, defaultValue, form, onChange)
  const total = Number.isFinite(count) ? Math.max(1, Math.min(10, Math.trunc(count))) : 5
  const step = precision ?? (allowHalf ? 0.5 : 1)
  const current = Number.isFinite(raw) ? Math.max(0, Math.min(total, Math.round(raw / step) * step)) : 0
  const locked = disabled || readOnly
  const amount = locked ? current : (preview ?? current)
  const accent = typeof color === 'function' ? color(amount) : color
  const caption = (score: number) => texts[Math.ceil(score) - 1] ?? ''
  const minimum = clearable || current === 0 ? 0 : step

  useLayoutEffect(() => {
    highlight(undefined)
  }, [total, step, locked])

  function hover(next?: number) {
    if (next === preview) return
    highlight(next)
    onHoverChange?.(next ?? null)
  }

  function commit(next: number) {
    hover()
    if (locked || next === current) return
    change(next)
  }
  function navigate(event: KeyboardEvent<HTMLSpanElement>) {
    if (locked || event.altKey || event.ctrlKey || event.metaKey) return
    let next = current
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
        next += (event.key === 'ArrowLeft') === rtl ? step : -step
        break
      }
      case 'ArrowDown':
        next -= step
        break
      case 'ArrowUp':
        next += step
        break
      case 'Home':
        next = minimum
        break
      case 'End':
        next = total
        break
      case 'Delete':
      case 'Backspace':
        if (!clearable) return
        next = 0
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
    commit(Math.min(total, Math.max(minimum, next)))
  }
  function fromPoint(e: MouseEvent<HTMLSpanElement>, index: number) {
    if (step === 1) return index + 1
    const star = e.currentTarget
    const bounds = star.getBoundingClientRect()
    const distance = star.matches(':dir(rtl)') ? bounds.right - e.clientX : e.clientX - bounds.left
    return index + Math.min(1, Math.max(step, (Math.floor(distance / Math.max(1, bounds.width) / step) + 1) * step))
  }

  return (
    <span
      {...props}
      role="slider"
      data-size={size}
      style={accent ? ({ ...style, '--yr-accent': accent } as CSSProperties) : style}
      tabIndex={locked ? undefined : 0}
      className={['yuani-rating', className].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      aria-valuemin={minimum}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={
        description ?? (current === 0 ? '未评分' : current + ' 星，满分 ' + total + ' 星' + (showText ? ' ' + caption(current) : ''))
      }
      onKeyDown={navigate}
      onPointerLeave={() => hover()}
      onPointerCancel={() => hover()}
      onBlur={() => hover()}
    >
      {Array.from({ length: total }, (_, index) => {
        const fill = amount - index
        return (
          <span
            key={index}
            aria-hidden
            className="yuani-rating-star"
            data-fill={fill >= 1 ? 'full' : fill === 0.75 ? 'three-quarters' : fill === 0.5 ? 'half' : fill === 0.25 ? 'quarter' : 'none'}
            data-preview={(preview !== undefined && Math.ceil(preview) === index + 1) || undefined}
            onPointerMove={(e) => {
              if (!locked && e.pointerType !== 'touch') hover(fromPoint(e, index))
            }}
            onClick={(e) => {
              if (locked) return
              const next = fromPoint(e, index)
              commit(clearable && current === next ? 0 : next)
            }}
          >
            {renderIcon ? <span className="yuani-rating-glyph">{renderIcon(index, false)}</span> : <Star aria-hidden />}
            {renderIcon ? <span className="yuani-rating-glyph">{renderIcon(index, true)}</span> : <Star aria-hidden />}
          </span>
        )
      })}
      {(showScore || showText) && (
        <span className="yuani-rating-caption" aria-hidden>
          {showScore && <b>{amount}</b>}
          {showText && caption(amount)}
        </span>
      )}
      <input ref={field} type="hidden" name={name} form={form} disabled={disabled} value={current} />
    </span>
  )
}

const sentiments = ['很差', '较差', '一般', '满意', '很满意']
const mouths = [
  'M12 28Q20 18 28 28',
  'M14 26Q20 21 26 26',
  'M15 25H25',
  'M13 23Q20 32 27 23',
  'M12 22H28C27 32 13 32 12 22Z',
]

function Face({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 40 40" width={40} height={40} aria-hidden>
      <circle cx="20" cy="20" r="18" className="yuani-face-disc" />
      <path
        d="M8 13Q12 6 21 6"
        stroke="white"
        strokeWidth="2"
        opacity=".52"
        fill="none"
        strokeLinecap="round"
      />
      <g className="yuani-face-expression" fill="currentColor">
        {index === 0 && (
          <path
            d="M10 12L16 14 M24 14L30 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
        {index === 4 ? (
          <path
            d="M10 17Q13 12 16 17 M24 17Q27 12 30 17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        ) : (
          <g>
            <ellipse cx="13.5" cy="17.5" rx="1.65" ry="2.15" />
            <ellipse cx="26.5" cy="17.5" rx="1.65" ry="2.15" />
          </g>
        )}
        <path
          d={mouths[index]}
          fill={index === 4 ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {index >= 3 && (
          <g fill="var(--yuani-danger)" opacity=".38">
            <ellipse cx="9" cy="22" rx="2.4" ry="1.55" />
            <ellipse cx="31" cy="22" rx="2.4" ry="1.55" />
          </g>
        )}
      </g>
    </svg>
  )
}

function SurveyRating({
  mode,
  labels,
  value,
  defaultValue = null,
  onChange,
  clearable = true,
  disabled = false,
  readOnly = false,
  name,
  form,
  className,
  ...props
}: SurveyRatingProps) {
  const { field, raw, preview, highlight, change } = useRating(value, defaultValue, form, onChange)
  const faces = mode === 'faces'
  const min = faces ? 1 : 0
  const max = faces ? 5 : 10
  const count = max - min + 1
  const current = raw !== null && Number.isInteger(raw) && raw >= min && raw <= max ? raw : null
  const locked = disabled || readOnly
  const shown = locked ? current : (preview ?? current)
  useLayoutEffect(() => highlight(undefined), [locked, current])

  function label(index: number) {
    return (
      labels?.[index]?.trim() ||
      (faces ? sentiments[index] : index === 0 ? '完全不会推荐' : index === 10 ? '非常愿意推荐' : '')
    )
  }
  function commit(next: number | null) {
    highlight(undefined)
    if (locked || next === current || (next === null && !clearable)) return
    change(next)
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, score: number) {
    if (locked || event.ctrlKey || event.metaKey || event.altKey) return
    let next: number | null
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
        next = score + ((event.key === 'ArrowLeft') === rtl ? 1 : -1)
        break
      }
      case 'ArrowDown':
        next = score + 1
        break
      case 'ArrowUp':
        next = score - 1
        break
      case 'Home':
        next = min
        break
      case 'End':
        next = max
        break
      case 'Backspace':
      case 'Delete':
        if (!clearable) return
        next = null
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
    const target = next === null ? null : next > max ? min : next < min ? max : next
    const buttons = event.currentTarget.parentElement?.querySelectorAll('button')
    buttons?.[(target ?? min) - min]?.focus()
    commit(target)
  }

  const caption =
    shown === null ? '未评分' : (shown > min && shown < max && label(shown)) || shown + ' 分'

  return (
    <span
      aria-label={faces ? '满意度' : '推荐度'}
      {...props}
      role="radiogroup"
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      className={['yuani-survey-rating', className].filter(Boolean).join(' ')}
      data-mode={mode}
      onPointerLeave={() => highlight(undefined)}
      onPointerCancel={() => highlight(undefined)}
      onBlur={() => highlight(undefined)}
    >
      <span className="yuani-survey-options">
        {Array.from({ length: count }, (_, index) => {
          const score = min + index
          const text = label(index)
          const checked = current === score
          return (
            <button
              type="button"
              key={score}
              role="radio"
              disabled={disabled}
              aria-label={score + ' 分' + (text ? '，' + text : '')}
              aria-checked={checked}
              tabIndex={!locked && score === (current ?? min) ? 0 : -1}
              data-preview={(!locked && preview === score) || undefined}
              onPointerEnter={(e) => {
                if (!locked && e.pointerType !== 'touch') highlight(score)
              }}
              onKeyDown={(e) => navigate(e, score)}
              onClick={() => commit(checked ? null : score)}
            >
              {faces ? <Face index={index} /> : null}
              <span>{faces ? text : score}</span>
            </button>
          )
        })}
      </span>
      {!faces && (
        <span className="yuani-survey-key" aria-hidden>
          <span>{label(min)}</span>
          <b key={shown}>{caption}</b>
          <span>{label(max)}</span>
        </span>
      )}
      <input
        ref={field}
        type="hidden"
        form={form}
        disabled={disabled}
        name={name}
        value={current ?? ''}
      />
    </span>
  )
}
