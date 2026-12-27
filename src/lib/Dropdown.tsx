import {
  cloneElement,
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Check } from 'lucide-react'
import { BranchMenu } from './BranchMenu.tsx'
import { anchorPopover } from './popover.ts'

export type DropdownItem = {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  danger?: boolean
  divider?: boolean
  children?: readonly DropdownItem[]
}

export type ActionTrigger = {
  children: ReactElement<ComponentPropsWithRef<'button'>>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

export type DropdownProps = ActionTrigger & {
  items: readonly DropdownItem[]
  activeValue?: string
  multiple?: boolean
  searchable?: boolean
  selectedValues?: readonly string[]
  defaultSelectedValues?: readonly string[]
  onValuesChange?: (values: string[]) => void
  onSelect?: (value: string) => void
}

type PopupProps = ActionTrigger & {
  kind: 'menu' | 'dialog'
  titleId?: string
  descriptionId?: string
  onCancel?: () => void
  render: (close: () => void) => ReactNode
}

// Both surfaces share trigger semantics, light dismissal, anchoring and focus return.
// Clone only the button's interaction props so its own ref and event handlers survive.
export function ActionPopup({
  kind,
  titleId,
  descriptionId,
  onCancel,
  children,
  render,
  className,
  style,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  disabled,
}: PopupProps) {
  const uid = useId()
  const id = children.props.id ?? uid + '-button'
  const host = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const arrow = useRef<HTMLSpanElement>(null)
  const [local, update] = useState(defaultOpen)
  const blocked = !!(disabled || children.props.disabled)
  const isMenu = kind === 'menu'
  const open = !blocked && (controlled ?? local)
  const initial = useRef<'first' | 'last' | 'current'>('current')
  const change = useRef(onOpenChange)
  useLayoutEffect(() => {
    change.current = onOpenChange
  }, [onOpenChange])

  function toggle(next: boolean) {
    if (controlled === undefined) update(next)
    change.current?.(next)
  }
  function close() {
    host.current?.querySelector('button')?.focus({ preventScroll: true })
    toggle(false)
  }
  function dismiss() {
    close()
    onCancel?.()
  }

  useLayoutEffect(() => {
    const el = panel.current!
    const button = host.current!.querySelector('button')!
    if (!open) {
      if (el.hidePopover && el.matches(':popover-open')) el.hidePopover()
      if (blocked) update(false)
      return
    }
    el.style.removeProperty('max-height')
    const stop = anchorPopover(button, el, () => toggle(false), {
      width: isMenu ? 204 : 296,
      maxHeight: isMenu ? 308 : 416,
    })
    // The anchor shifts the panel to stay inside the viewport. Keep the tip on the trigger.
    const tip = arrow.current
    const align = () => {
      if (tip)
        tip.style.left =
          Math.max(17, Math.min(el.offsetWidth - 17, parseFloat(el.style.transformOrigin))) + 'px'
    }
    const observer = tip ? new MutationObserver(align) : null
    observer?.observe(el, { attributes: true, attributeFilter: ['style'] })
    align()
    const choices = el.querySelectorAll<HTMLButtonElement>('button:enabled')
    const current = el.querySelector<HTMLButtonElement>('button[aria-current=true]:enabled')
    const target =
      initial.current === 'last'
        ? choices[choices.length - 1]
        : initial.current === 'current' && current
          ? current
          : choices[0]
    ;(el.querySelector<HTMLInputElement>('input[type=search]') ?? target)?.focus({ preventScroll: true })
    return () => {
      observer?.disconnect()
      stop()
    }
  }, [open, isMenu, blocked, controlled])

  function keyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (!open || event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      dismiss()
    } else if (event.key === 'Tab') {
      // Return to the trigger before normal Tab traversal leaves a menu or the last dialog action.
      const buttons = panel.current!.querySelectorAll('button:enabled')
      const edge = event.shiftKey ? buttons[0] : buttons[buttons.length - 1]
      if (isMenu || event.target === edge) close()
    }
  }
  return (
    <span
      className={['yuani-action-anchor', className].filter(Boolean).join(' ')}
      style={style}
      ref={host}
      onKeyDown={keyDown}
    >
      {cloneElement(children, {
        id,
        type: 'button',
        disabled: blocked,
        'aria-expanded': open,
        'aria-haspopup': kind,
        'aria-controls': uid,
        onClick(event) {
          children.props.onClick?.(event)
          if (event.defaultPrevented || blocked) return
          initial.current = 'current'
          toggle(!open)
        },
        onKeyDown(event) {
          children.props.onKeyDown?.(event)
          if (!isMenu || event.defaultPrevented || blocked || event.altKey || event.ctrlKey || event.metaKey)
            return
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault()
            event.stopPropagation()
            initial.current = event.key === 'ArrowUp' ? 'last' : 'first'
            toggle(true)
          }
        },
      })}
      <span
        ref={panel}
        id={uid}
        popover="manual"
        role={kind}
        inert={!open}
        aria-labelledby={titleId ?? id}
        aria-describedby={descriptionId}
        className={'yuani-action-popup ' + (isMenu ? 'yuani-dropdown' : 'yuani-popconfirm')}
        data-open={open || undefined}
        onClick={(event) => event.stopPropagation()}
      >
        {!isMenu && <span className="yuani-popconfirm-arrow" ref={arrow} aria-hidden />}
        {render(close)}
      </span>
    </span>
  )
}

function track(button: HTMLButtonElement) {
  const list = button.parentElement!
  const top = button.offsetTop
  const bottom = top + button.offsetHeight
  const previous = Number(list.dataset.offset)
  list.toggleAttribute('data-tracking', Math.abs(previous - top) < 100)
  list.dataset.offset = String(top)
  list.style.setProperty('--yuani-action-y', top + 'px')
  list.style.setProperty('--yuani-action-height', button.offsetHeight + 'px')
  list.toggleAttribute('data-danger', button.hasAttribute('data-danger'))
  if (top < list.scrollTop + 6) list.scrollTop = top - 6
  else if (bottom > list.scrollTop + list.clientHeight - 6) list.scrollTop = bottom - list.clientHeight + 6
}

// Pointer-anchored menus share the same typeahead, roving focus and selection rules.
export function MenuOptions({
  items,
  activeValue,
  onSelect,
  close,
}: Pick<DropdownProps, 'items' | 'activeValue' | 'onSelect'> & {
  close: () => void
}) {
  const search = useRef({ text: '', time: 0 })
  function navigate(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
    const index = options.indexOf(event.target as HTMLButtonElement)
    let target: HTMLButtonElement | undefined
    switch (event.key) {
      case 'ArrowDown':
        target = options[(index + 1) % options.length]
        break
      case 'ArrowUp':
        target = options[(index - 1 + options.length) % options.length]
        break
      case 'Home':
        target = options[0]
        break
      case 'End':
        target = options.at(-1)
        break
      default: {
        if (event.key.length !== 1 || event.key === ' ') return
        const time = Date.now()
        const char = event.key.toLowerCase()
        const prev = search.current
        const text = time - prev.time > 600 || prev.text === char ? char : prev.text + char
        search.current = { time, text }
        const order = [...options.slice(index + 1), ...options.slice(0, index + 1)]
        target = order.find((button) => button.textContent?.trim().toLowerCase().startsWith(text))
      }
    }
    event.preventDefault()
    event.stopPropagation()
    target?.focus({ preventScroll: true })
  }
  return (
    <span className="yuani-dropdown-list" onKeyDown={navigate}>
      {items.map(({ value, label, disabled, icon, danger, divider }, index) => (
        <Fragment key={value}>
          {!!index && divider && <span role="separator" className="yuani-action-divider" />}
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={disabled}
            aria-current={activeValue === value || undefined}
            data-danger={danger || undefined}
            onFocus={(event) => track(event.currentTarget)}
            onPointerMove={(event) => {
              if (
                !disabled &&
                event.pointerType !== 'touch' &&
                document.activeElement !== event.currentTarget
              )
                event.currentTarget.focus({ preventScroll: true })
            }}
            onClick={() => {
              close()
              onSelect?.(value)
            }}
          >
            {icon != null && (
              <span className="yuani-action-icon" aria-hidden>
                {icon}
              </span>
            )}
            <span>{label}</span>
            {activeValue === value && <Check className="yuani-action-check" aria-hidden size={16} />}
          </button>
        </Fragment>
      ))}
    </span>
  )
}

export function Dropdown({
  items,
  activeValue,
  onSelect,
  disabled,
  multiple,
  searchable,
  selectedValues,
  defaultSelectedValues,
  onValuesChange,
  ...props
}: DropdownProps) {
  const advanced = multiple || searchable || items.some((item) => item.children?.length)
  return (
    <ActionPopup
      {...props}
      kind="menu"
      disabled={disabled || !items.some((i) => !i.disabled)}
      render={(close) =>
        advanced ? (
          <BranchMenu
            items={items}
            activeValue={activeValue}
            onSelect={onSelect}
            close={close}
            multiple={multiple}
            searchable={searchable}
            selectedValues={selectedValues}
            defaultSelectedValues={defaultSelectedValues}
            onValuesChange={onValuesChange}
          />
        ) : (
          <MenuOptions items={items} activeValue={activeValue} onSelect={onSelect} close={close} />
        )
      }
    />
  )
}
