import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ChevronRight, Ellipsis } from 'lucide-react'
import { anchorPopover } from './popover.ts'

export type BreadcrumbItem = {
  value: string
  label: string
  icon?: ReactNode
  href?: string
}
export type BreadcrumbProps = Omit<ComponentPropsWithRef<'nav'>, 'children' | 'onChange'> & {
  items: readonly BreadcrumbItem[]
  onChange?: (value: string) => void
  maxItems?: number
  separator?: ReactNode
}

export function Breadcrumb({
  items,
  onChange,
  maxItems = 4,
  separator,
  className,
  'aria-label': label,
  ...props
}: BreadcrumbProps) {
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [expanded, expand] = useState(false)
  const limit = Number.isFinite(maxItems) ? Math.max(3, Math.floor(maxItems)) : 4
  // Keep the root and the most recent levels. The disclosure occupies one slot.
  const folded = items.length > limit ? items.slice(1, items.length - limit + 2) : []
  const visible = folded.length ? [items[0], null, ...items.slice(1 + folded.length)] : items
  const open = expanded && folded.length > 0
  const reverse = useRef(false)

  function close() {
    expand(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function options() {
    return Array.from(panel.current!.querySelectorAll<HTMLElement>('a,button'))
  }
  useLayoutEffect(() => {
    if (!open) {
      const popup = panel.current
      if (popup?.hidePopover && popup.matches(':popover-open')) popup.hidePopover()
      if (expanded) expand(false)
      return
    }
    const popup = panel.current!
    popup.style.removeProperty('max-height')
    const cleanup = anchorPopover(trigger.current!, popup, () => expand(false), { width: 210 })
    options()
      .at(reverse.current ? -1 : 0)
      ?.focus()
    return cleanup
  }, [open, expanded, folded.length])

  function navigate(e: KeyboardEvent<HTMLLIElement>) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent.isComposing) return
    if (open && e.key === 'Escape') close()
    else if (!open && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      reverse.current = e.key === 'ArrowUp'
      expand(true)
    } else if (open) {
      const rows = options()
      const index = rows.indexOf(e.target as HTMLElement)
      if (e.key === 'Home') rows[0]?.focus()
      else if (e.key === 'End') rows.at(-1)?.focus()
      else if (e.key === 'ArrowDown') rows[(index + 1) % rows.length]?.focus()
      else if (e.key === 'ArrowUp') rows[(index + rows.length - 1) % rows.length]?.focus()
      else return
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  function entry(item: BreadcrumbItem, last = false, inPopup = false) {
    const text = (
      <>
        {item.icon && (
          <span aria-hidden className="yuani-navigation-icon">
            {item.icon}
          </span>
        )}
        <span>{item.label}</span>
      </>
    )
    const attrs = {
      className: 'yuani-breadcrumb-item',
      onClick: () => {
        if (inPopup) close()
        onChange?.(item.value)
      },
    }
    if (!last && item.href)
      return (
        <a key={item.value} href={item.href} {...attrs}>
          {text}
        </a>
      )
    if (!last && onChange)
      return (
        <button key={item.value} type="button" {...attrs}>
          {text}
        </button>
      )
    return (
      <span key={item.value} className="yuani-breadcrumb-item" aria-current={last ? 'page' : undefined}>
        {text}
      </span>
    )
  }
  return (
    <nav
      {...props}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '面包屑')}
      className={['yuani-breadcrumb', className].filter(Boolean).join(' ')}
    >
      <ol role="list">
        {visible.map((item, index) => (
          <li key={item ? 'page-' + item.value : 'more'} onKeyDown={item ? undefined : navigate}>
            {index > 0 && (
              <span className="yuani-breadcrumb-separator" aria-hidden>
                {separator ?? <ChevronRight size={14} />}
              </span>
            )}
            {item ? (
              entry(item, index === visible.length - 1)
            ) : (
              <>
                <button
                  ref={trigger}
                  type="button"
                  className="yuani-breadcrumb-item"
                  aria-label="显示更多层级"
                  aria-expanded={open}
                  aria-controls={uid}
                  onClick={() => {
                    reverse.current = false
                    expand(!open)
                  }}
                >
                  <Ellipsis size={17} aria-hidden />
                </button>
                <div
                  ref={panel}
                  className="yuani-select-popup yuani-breadcrumb-popup"
                  popover="manual"
                  role="group"
                  aria-label="更多层级"
                  id={uid}
                  inert={!open}
                  data-open={open || undefined}
                >
                  {folded.map((node) => entry(node, false, true))}
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
