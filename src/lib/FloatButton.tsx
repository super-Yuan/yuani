import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Plus, X } from 'lucide-react'

export type FloatAction = {
  label: string
  icon?: ReactNode
  disabled?: boolean
  onClick: () => void
}

export type FloatButtonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  label: string
  icon?: ReactNode
  extended?: boolean
  position?: 'fixed' | 'absolute'
  variant?: 'primary' | 'secondary'
  actions?: readonly FloatAction[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function items(node: HTMLElement) {
  return Array.from(node.querySelectorAll<HTMLButtonElement>('.yuani-float-actions button:enabled'))
}

export function FloatButton({
  label,
  icon,
  extended = false,
  position = 'fixed',
  variant = 'primary',
  actions,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
  style,
  onClick,
  ...props
}: FloatButtonProps) {
  const id = useId()
  const host = useRef<HTMLSpanElement>(null)
  const target = useRef<'first' | 'last' | null>(null)
  const [local, setLocal] = useState(defaultOpen)
  const expandable = !!actions?.length
  const open = expandable && !disabled && (controlled ?? local)
  function change(next: boolean) {
    if (controlled === undefined) setLocal(next)
    onOpenChange?.(next)
  }
  function close() {
    host.current?.querySelector('button')?.focus({ preventScroll: true })
    change(false)
  }
  const callback = useRef(onOpenChange)
  useLayoutEffect(() => {
    callback.current = onOpenChange
  }, [onOpenChange])

  useLayoutEffect(() => {
    if (!open) {
      if (disabled || !expandable) setLocal(false)
      return
    }
    const node = host.current!
    const list = node.querySelector<HTMLElement>('.yuani-float-actions')!
    const box = position === 'absolute' ? node.offsetParent : null
    function fit() {
      const rect = node.getBoundingClientRect()
      const boundary = box?.getBoundingClientRect()
      const above = rect.top - Math.max(boundary?.top ?? 0, 0)
      const below = Math.min(boundary?.bottom ?? innerHeight, innerHeight) - rect.bottom
      const down = below > above && above < list.scrollHeight + 4
      list.toggleAttribute('data-down', down)
      list.style.maxHeight = Math.max(0, (down ? below : above) - 4) + 'px'
      const rtl = getComputedStyle(node).direction === 'rtl'
      const room = rtl ? (boundary?.right ?? innerWidth) - rect.left : rect.right - (boundary?.left ?? 0)
      list.style.maxWidth = Math.max(0, room + 8) + 'px'
    }
    function outside(e: Event) {
      if (node.contains(e.target as Node)) return
      if (controlled === undefined) setLocal(false)
      callback.current?.(false)
    }
    fit()
    if (target.current) {
      const buttons = items(node)
      const focus = target.current === 'last' ? buttons.at(-1) : buttons[0]
      if (focus) {
        list.scrollTop = target.current === 'last' ? list.scrollHeight : 0
        focus.focus({ preventScroll: true })
      }
      target.current = null
    }
    const sizes = new ResizeObserver(fit)
    sizes.observe(node)
    if (box) sizes.observe(box)
    window.addEventListener('resize', fit)
    document.addEventListener('scroll', fit, true)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside, true)
    return () => {
      sizes.disconnect()
      window.removeEventListener('resize', fit)
      document.removeEventListener('scroll', fit, true)
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside, true)
    }
  }, [open, disabled, expandable, controlled, position, actions?.length])

  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (!expandable || disabled || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      e.preventDefault()
      close()
      return
    }
    const up = e.key === 'ArrowUp'
    if (!up && e.key !== 'ArrowDown' && !(open && (e.key === 'Home' || e.key === 'End'))) return
    e.preventDefault()
    e.stopPropagation()
    if (!open) {
      target.current = up ? 'last' : 'first'
      change(true)
      return
    }
    const buttons = items(e.currentTarget)
    const index = buttons.indexOf(e.target as HTMLButtonElement)
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? buttons.length - 1
          : index < 0
            ? up
              ? buttons.length - 1
              : 0
            : (index + (up ? -1 : 1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  }
  return (
    <span
      ref={host}
      style={{ ...style, position }}
      className={['yuani-float', className].filter(Boolean).join(' ')}
      data-local={position === 'absolute' || undefined}
      onKeyDown={navigate}
    >
      <button
        type="button"
        aria-label={label}
        {...props}
        disabled={disabled}
        className="yuani-float-trigger"
        data-variant={variant}
        data-extended={extended || undefined}
        {...(expandable ? { 'aria-expanded': open, 'aria-controls': id } : {})}
        onClick={(e) => {
          onClick?.(e)
          if (!expandable || e.defaultPrevented) return
          target.current = !open && e.detail === 0 ? 'first' : null
          change(!open)
        }}
      >
        <span className="yuani-float-icon" aria-hidden>
          <span>{icon ?? <Plus size={22} />}</span>
          {expandable && <X size={20} />}
        </span>
        {extended && <span>{label}</span>}
      </button>
      {expandable && (
        <span
          id={id}
          role="group"
          aria-label={label}
          className="yuani-float-actions"
          inert={!open}
          data-open={open || undefined}
        >
          {actions.map(({ label: title, icon: itemIcon, disabled: blocked, onClick: run }, i) => (
            <button
              key={title}
              type="button"
              disabled={blocked}
              onClick={() => {
                close()
                run()
              }}
              style={
                { '--yuani-float-delay': Math.min(actions.length - i - 1, 5) * 34 + 'ms' } as CSSProperties
              }
            >
              {itemIcon && <span aria-hidden>{itemIcon}</span>}
              <span>{title}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  )
}
