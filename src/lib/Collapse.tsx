import { useId, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export type CollapseItem = {
  value: string
  title: ReactNode
  content: ReactNode
  disabled?: boolean
}

export type CollapseProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange' | 'defaultValue'> & {
  items: readonly CollapseItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  accordion?: boolean
}

function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
  const root = e.currentTarget.closest('.yuani-collapse')!
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>(':scope > div > h3 > button:enabled'))
  const index = buttons.indexOf(e.currentTarget)
  let target: number
  switch (e.key) {
    case 'Home':
      target = 0
      break
    case 'End':
      target = buttons.length - 1
      break
    case 'ArrowDown':
      target = (index + 1) % buttons.length
      break
    case 'ArrowUp':
      target = (index + buttons.length - 1) % buttons.length
      break
    default:
      return
  }
  e.preventDefault()
  buttons[target]?.focus()
}

export function Collapse({
  items,
  value,
  defaultValue = [],
  onChange,
  accordion = false,
  className,
  ...props
}: CollapseProps) {
  const uid = useId()
  const [local, setLocal] = useState(defaultValue)
  const enabled = new Set(items.filter((item) => !item.disabled).map((item) => item.value))
  const selected = Array.from(new Set(value ?? local)).filter((key) => enabled.has(key))
  const active = accordion ? selected.slice(0, 1) : selected

  function toggle(key: string) {
    const next = active.includes(key) ? active.filter((v) => v !== key) : accordion ? [key] : [...active, key]
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  return (
    <div {...props} role="group" className={['yuani-collapse', className].filter(Boolean).join(' ')}>
      {items.map((item, i) => {
        const open = active.includes(item.value)
        const buttonId = uid + '-trigger-' + i
        const panelId = uid + '-panel-' + i
        return (
          <div key={item.value} className="yuani-collapse-item">
            <h3>
              <button
                type="button"
                id={buttonId}
                className="yuani-collapse-button"
                disabled={item.disabled}
                aria-controls={panelId}
                aria-expanded={open}
                onClick={() => toggle(item.value)}
                onKeyDown={moveFocus}
              >
                <span>{item.title}</span>
                <ChevronDown size={16} aria-hidden />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              inert={!open}
              className="yuani-collapse-panel"
            >
              <div>
                <div className="yuani-collapse-content">{item.content}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
