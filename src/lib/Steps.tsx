import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react'
import { Check, LoaderCircle, X } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'

type StepState = 'process' | 'wait' | 'error' | 'finish'

export type StepItem = {
  title: ReactNode
  description?: ReactNode
  disabled?: boolean
  icon?: ReactNode
  status?: StepState
  percent?: number
}

export type StepsProps = Omit<ComponentPropsWithRef<'ol'>, 'children' | 'onChange'> & {
  items: readonly StepItem[]
  current?: number
  defaultCurrent?: number
  navigable?: boolean
  disabled?: boolean
  size?: 'small' | 'medium' | 'large'
  onChange?: (index: number) => void
  beforeChange?: (next: number, current: number) => boolean | Promise<boolean>
  onChangeError?: (error: unknown, next: number) => void
  direction?: 'horizontal' | 'vertical'
  status?: StepState
}

function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return
  const root = e.currentTarget.closest('ol')!
  const vertical = root.dataset.direction === 'vertical'
  const rtl = !vertical && getComputedStyle(root).direction === 'rtl'
  const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
  const backward = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>(':scope > li > button:enabled'))
  const index = buttons.indexOf(e.currentTarget)
  let target: number
  switch (e.key) {
    case 'Home':
      target = 0
      break
    case 'End':
      target = buttons.length - 1
      break
    case forward:
      target = index + 1
      break
    case backward:
      target = index - 1
      break
    default:
      return
  }
  e.preventDefault()
  buttons[target]?.focus()
}

export function Steps({
  items,
  current,
  defaultCurrent = 0,
  navigable,
  disabled,
  size = 'medium',
  beforeChange,
  onChangeError,
  onChange,
  direction = 'horizontal',
  status = 'process',
  className,
  ...props
}: StepsProps) {
  const id = useId()
  const { t } = useYuaniLocale()
  const [local, setLocal] = useState(defaultCurrent)
  const [pending, setPending] = useState(-1)
  const request = useRef<Promise<boolean> | null>(null)
  const active = Math.max(0, Math.min(items.length, Math.trunc(current ?? local) || 0))
  const interactive = navigable ?? !!(onChange || beforeChange)
  const unavailable = pending !== -1 && (!items[pending] || items[pending].disabled)
  useLayoutEffect(() => {
    if (current === undefined && local !== active) setLocal(active)
    return () => { request.current = null }
  }, [active, current, items.length, interactive, disabled])
  useLayoutEffect(() => {
    if (unavailable) request.current = null
    if (!request.current && pending !== -1) setPending(-1)
  }, [active, current, items.length, interactive, disabled, pending, unavailable])

  async function select(index: number) {
    if (disabled || items[index].disabled || index === active || request.current) return
    if (beforeChange) {
      let task: Promise<boolean> | undefined
      try {
        const result = beforeChange(index, active)
        if (typeof result === 'boolean') {
          if (!result) return
        } else {
          task = Promise.resolve(result)
          request.current = task
          setPending(index)
          const accepted = await task
          if (request.current !== task || accepted !== true) return
        }
      } catch (error) {
        if (!task || request.current === task) onChangeError?.(error, index)
        return
      } finally {
        if (task && request.current === task) {
          request.current = null
          setPending(-1)
        }
      }
    }
    if (current === undefined) setLocal(index)
    onChange?.(index)
  }

  return (
    <ol
      {...props}
      role="list"
      data-direction={direction}
      data-size={size}
      aria-busy={pending !== -1 || props['aria-busy']}
      className={['yuani-steps', className].filter(Boolean).join(' ')}
    >
      {items.map((item, index) => {
        const state = item.status ?? (index < active ? 'finish' : index === active ? status : 'wait')
        const percent = state === 'process' && Number.isFinite(item.percent)
          ? Math.max(0, Math.min(100, Math.round(item.percent!))) : undefined
        const waiting = pending === index
        const here = index === active ? 'step' : undefined
        const titleId = id + '-title-' + index
        const hintId = id + '-hint-' + index
        const body = (
          <>
            <span className="yuani-step-dot" aria-hidden>
              {percent !== undefined && (
                <svg className="yuani-step-progress" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percent} />
                </svg>
              )}
              <span key={waiting ? 'pending' : state}>
                {waiting ? <LoaderCircle className="yuani-step-loader" size={16} /> :
                  state === 'finish' ? <Check size={16} /> : state === 'error' ? <X size={16} /> : item.icon ?? index + 1}
              </span>
            </span>
            <span className="yuani-step-label">
              <span id={titleId}>{item.title}</span>
              <span id={hintId}>
                <span className="yuani-step-state">
                  {t(waiting ? '正在检查步骤' : { finish: '已完成', process: '进行中', error: '出错', wait: '等待中' }[state])}
                  {percent !== undefined && ' ' + percent + '%'}
                </span>
                {item.description != null && <span className="yuani-step-hint">{item.description}</span>}
              </span>
            </span>
          </>
        )
        return (
          <li key={index} data-status={state} aria-current={interactive ? undefined : here}>
            {interactive ? (
              <button
                className="yuani-step"
                type="button"
                aria-current={here}
                aria-labelledby={titleId}
                aria-describedby={hintId}
                disabled={disabled || item.disabled}
                aria-disabled={pending !== -1 || undefined}
                aria-busy={waiting || undefined}
                onKeyDown={moveFocus}
                onClick={() => void select(index)}
              >
                {body}
              </button>
            ) : (
              <span className="yuani-step">{body}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
