import { useId, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'

export type StepItem = {
  title: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export type StepsProps = Omit<ComponentPropsWithRef<'ol'>, 'children' | 'onChange'> & {
  items: readonly StepItem[]
  current?: number
  onChange?: (index: number) => void
  direction?: 'horizontal' | 'vertical'
  status?: 'process' | 'wait' | 'error'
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
  current = 0,
  onChange,
  direction = 'horizontal',
  status = 'process',
  className,
  ...props
}: StepsProps) {
  const id = useId()
  const active = Math.max(0, Math.min(items.length, Math.trunc(current) || 0))

  return (
    <ol
      {...props}
      role="list"
      data-direction={direction}
      className={['yuani-steps', className].filter(Boolean).join(' ')}
    >
      {items.map((item, index) => {
        const state = index < active ? 'finish' : index === active ? status : 'wait'
        const here = index === active ? 'step' : undefined
        const titleId = id + '-title-' + index
        const hintId = id + '-hint-' + index
        const body = (
          <>
            <span className="yuani-step-dot" aria-hidden>
              <span key={state}>
                {state === 'finish' ? <Check size={16} /> : state === 'error' ? <X size={16} /> : index + 1}
              </span>
            </span>
            <span className="yuani-step-label">
              <span id={titleId}>{item.title}</span>
              <span id={hintId}>
                <span className="yuani-step-state">
                  {{ finish: '已完成', process: '进行中', error: '出错', wait: '等待中' }[state]}
                </span>
                {item.description != null && <span className="yuani-step-hint">{item.description}</span>}
              </span>
            </span>
          </>
        )
        return (
          <li key={index} data-status={state} aria-current={onChange ? undefined : here}>
            {onChange ? (
              <button
                className="yuani-step"
                type="button"
                aria-current={here}
                aria-labelledby={titleId}
                aria-describedby={hintId}
                disabled={item.disabled}
                onKeyDown={moveFocus}
                onClick={() => {
                  if (index !== active) onChange(index)
                }}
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
