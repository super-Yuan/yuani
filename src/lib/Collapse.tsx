import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export type CollapseItem = {
  value: string
  title: ReactNode
  content: ReactNode | (() => ReactNode)
  disabled?: boolean
  extra?: ReactNode
}

export type CollapseProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange' | 'defaultValue'> & {
  items: readonly CollapseItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  accordion?: boolean
  allowCollapse?: boolean
  disabled?: boolean
  lazy?: boolean
  destroyOnClose?: boolean
  bordered?: boolean
  iconPosition?: 'start' | 'end'
}

function CollapsePanel({
  id, label, open, content, lazy, destroyOnClose,
}: {
  id: string
  label: string
  open: boolean
  content: CollapseItem['content']
  lazy: boolean
  destroyOnClose: boolean
}) {
  const panel = useRef<HTMLDivElement>(null)
  const [mounted, mount] = useState(open || (!lazy && !destroyOnClose))
  useLayoutEffect(() => {
    if (open || (!lazy && !destroyOnClose)) {
      mount(true)
      return
    }
    if (!destroyOnClose || !mounted) return
    // Keep the subtree through the closing transition. Reopening cancels disposal.
    const animations = panel.current?.getAnimations?.() ?? []
    if (!animations.length) {
      mount(false)
      return
    }
    let current = true
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (current) mount(false)
    })
    return () => { current = false }
  }, [open, lazy, destroyOnClose, mounted])
  return (
    <div ref={panel} id={id} role="region" aria-labelledby={label} aria-hidden={!open}
      inert={!open} className="yuani-collapse-panel">
      <div>
        {(open || mounted) && (
          <div className="yuani-collapse-content">
            {typeof content === 'function' ? content() : content}
          </div>
        )}
      </div>
    </div>
  )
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
  allowCollapse = true,
  disabled = false,
  lazy = false,
  destroyOnClose = false,
  bordered = true,
  iconPosition = 'end',
  className,
  ...props
}: CollapseProps) {
  const uid = useId()
  const [local, setLocal] = useState(defaultValue)
  const enabled = new Set(items.filter((item) => !item.disabled).map((item) => item.value))
  const selected = Array.from(new Set(value ?? local)).filter((key) => enabled.has(key))
  const active = !allowCollapse && !selected.length
    ? Array.from(enabled).slice(0, 1)
    : accordion ? selected.slice(0, 1) : selected

  function toggle(key: string) {
    if (disabled || !enabled.has(key) || (!allowCollapse && active.length === 1 && active[0] === key)) return
    const next = active.includes(key) ? active.filter((v) => v !== key) : accordion ? [key] : [...active, key]
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  return (
    <div {...props} role="group" data-arrow={iconPosition} data-border={bordered ? undefined : 'none'}
      className={['yuani-collapse', className].filter(Boolean).join(' ')}>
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
                disabled={disabled || item.disabled}
                aria-disabled={(!allowCollapse && active.length === 1 && open) || undefined}
                aria-controls={panelId}
                aria-expanded={open}
                onClick={() => toggle(item.value)}
                onKeyDown={moveFocus}
              >
                <span>{item.title}</span>
                {item.extra != null && <small className="yuani-collapse-extra">{item.extra}</small>}
                <ChevronDown size={16} aria-hidden />
              </button>
            </h3>
            <CollapsePanel id={panelId} label={buttonId} open={open} content={item.content}
              lazy={lazy} destroyOnClose={destroyOnClose} />
          </div>
        )
      })}
    </div>
  )
}
