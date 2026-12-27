import { reducedMotion } from './motion.ts'
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ChevronDown } from 'lucide-react'

export type NavigationItem = {
  value: string
  label: string
  icon?: ReactNode
  href?: string
  disabled?: boolean
  children?: readonly NavigationItem[]
}
export type NavigationMenuProps = Omit<
  ComponentPropsWithRef<'nav'>,
  'children' | 'onChange' | 'defaultValue'
> & {
  items: readonly NavigationItem[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  direction?: 'horizontal' | 'vertical'
  expanded?: readonly string[]
  defaultExpanded?: readonly string[]
  onExpandedChange?: (values: string[]) => void
}

function firstPage(items: readonly NavigationItem[]): string | undefined {
  for (const item of items) {
    if (item.disabled) continue
    if (!item.children?.length) return item.value
    const nested = firstPage(item.children)
    if (nested !== undefined) return nested
  }
}

export function NavigationMenu({
  items,
  value,
  defaultValue,
  onChange,
  direction = 'horizontal',
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  className,
  'aria-label': label,
  ...props
}: NavigationMenuProps) {
  const uid = useId()
  const [local, select] = useState(defaultValue)
  const [branches, expand] = useState(defaultExpanded)
  const active = value ?? local ?? firstPage(items)
  const open = new Set(expanded ?? branches)
  const marker = useRef<HTMLSpanElement>(null)
  const previous = useRef<HTMLElement | null>(null)

  // Animate only the soft highlight. The link itself keeps its hit area and keyboard focus.
  useLayoutEffect(() => {
    const mark = marker.current
    const from = previous.current
    const to = mark?.parentElement ?? null
    previous.current = to
    if (!mark || !to || !from?.isConnected || from === to || from.closest('[inert]') || to.closest('[inert]'))
      return
    if (reducedMotion(to)) return
    const a = from.getBoundingClientRect()
    const b = to.getBoundingClientRect()
    if (!a.width || !b.width || !a.height || !b.height) return
    const offset = `translate(${a.x - b.x}px, ${a.y - b.y}px)`
    const size = `scale(${a.width / b.width}, ${a.height / b.height})`
    const animation = mark.animate?.([{ transform: offset + ' ' + size }, { transform: 'none' }], {
      duration: 310,
      easing: 'cubic-bezier(.2,.8,.2,1)',
    })
    return () => animation?.cancel()
  }, [active, direction])

  function toggle(key: string) {
    const next = new Set(open)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    const keys = Array.from(next)
    if (expanded === undefined) expand(keys)
    onExpandedChange?.(keys)
  }
  function visit(key: string) {
    if (active === key) return
    if (value === undefined) select(key)
    onChange?.(key)
  }

  function move(e: KeyboardEvent<HTMLElement>, item: NavigationItem, parent?: NavigationItem) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return
    const el = e.currentTarget
    const root = el.closest('.yuani-navigation')!
    const horizontal = direction === 'horizontal' && !parent
    const rtl = getComputedStyle(el).direction === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    const group = !!item.children?.length
    const expanded = group && open.has(item.value)
    const container = el.closest('ul')!
    const parentLink = container.parentElement?.previousElementSibling as HTMLElement | null
    const selector = horizontal ? ':scope > li > .yuani-navigation-item' : '.yuani-navigation-item'
    const scope = direction === 'vertical' ? root : container
    const order = Array.from(scope.querySelectorAll<HTMLElement>(selector)).filter(
      (node) => !node.matches(':disabled') && !node.closest('[inert]'),
    )
    const index = order.indexOf(el)
    let target: HTMLElement | undefined
    if (e.key === 'Home') target = order[0]
    else if (e.key === 'End') target = order.at(-1)
    else if (e.key === 'Escape' || (!horizontal && e.key === back)) {
      if (expanded) toggle(item.value)
      else if (parent && parentLink) {
        if (e.key === 'Escape') toggle(parent.value)
        target = parentLink
      } else return
    } else if (group && e.key === (horizontal ? 'ArrowDown' : forward)) {
      if (!expanded) toggle(item.value)
      else
        target =
          el.nextElementSibling?.querySelector<HTMLElement>(
            ':scope > ul > li > .yuani-navigation-item:not(:disabled)',
          ) ?? undefined
    } else if (e.key === (horizontal ? forward : 'ArrowDown')) target = order[(index + 1) % order.length]
    else if (e.key === (horizontal ? back : 'ArrowUp'))
      target = order[(index + order.length - 1) % order.length]
    else return
    e.preventDefault()
    e.stopPropagation()
    target?.focus()
  }

  function list(
    nodes: readonly NavigationItem[],
    id: string,
    parent?: NavigationItem,
    disabled = false,
  ): ReactNode {
    return (
      <ul className="yuani-navigation-list" role="list">
        {nodes.map((item, index) => {
          const branch = !!item.children?.length
          const blocked = disabled || item.disabled
          const current = !blocked && !branch && active === item.value
          const expanded = branch && !blocked && open.has(item.value)
          const nested = id + '-' + index
          const shared = {
            className: 'yuani-navigation-item',
            'aria-current': current ? ('page' as const) : undefined,
            onKeyDown: (e: KeyboardEvent<HTMLElement>) => move(e, item, parent),
            onClick: () => (branch ? toggle(item.value) : visit(item.value)),
          }
          const text = (
            <>
              {current && <span ref={marker} className="yuani-navigation-marker" aria-hidden />}
              {item.icon && (
                <span className="yuani-navigation-icon" aria-hidden>
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
              {branch && <ChevronDown size={15} aria-hidden />}
            </>
          )
          return (
            <li key={item.value}>
              {!blocked && !branch && item.href ? (
                <a {...shared} href={item.href}>
                  {text}
                </a>
              ) : (
                <button
                  {...shared}
                  type="button"
                  disabled={blocked}
                  aria-expanded={branch ? expanded : undefined}
                  aria-controls={branch ? nested : undefined}
                >
                  {text}
                </button>
              )}
              {branch && (
                <div
                  id={nested}
                  className="yuani-navigation-branch"
                  aria-hidden={!expanded}
                  inert={!expanded}
                >
                  {list(item.children!, nested, item, blocked)}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <nav
      {...props}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '导航菜单')}
      className={['yuani-navigation', className].filter(Boolean).join(' ')}
      data-direction={direction}
    >
      {list(items, uid)}
    </nav>
  )
}
