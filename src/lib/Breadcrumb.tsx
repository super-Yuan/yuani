import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ChevronDown, ChevronRight, Ellipsis } from 'lucide-react'
import { anchorPopover } from './popover.ts'
import { useYuaniLocale } from './localeContext.ts'

type BreadcrumbLink = {
  value: string
  label: string
  icon?: ReactNode
  href?: string
  disabled?: boolean
}
export type BreadcrumbItem = BreadcrumbLink & { siblings?: readonly BreadcrumbLink[] }
export type BreadcrumbProps = Omit<ComponentPropsWithRef<'nav'>, 'children' | 'onChange'> & {
  items: readonly BreadcrumbItem[]
  onChange?: (value: string) => void
  onSiblingChange?: (value: string, replaced: string) => void
  maxItems?: number
  itemsBeforeCollapse?: number
  collapsedContent?: ReactNode
  collapseMode?: 'menu' | 'inline'
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  separator?: ReactNode
}

function entry(item: BreadcrumbLink, last: boolean, select?: (value: string) => void) {
  const text = (
    <>
      {item.icon && <span aria-hidden className="yuani-navigation-icon">{item.icon}</span>}
      <span>{item.label}</span>
    </>
  )
  const attrs = {
    className: 'yuani-breadcrumb-item',
    onClick: () => select?.(item.value),
  }
  if (!last && item.href && !item.disabled)
    return <a key={item.value} href={item.href} {...attrs}>{text}</a>
  if (!last && (select || item.disabled))
    return <button key={item.value} type="button" {...attrs} disabled={item.disabled}>{text}</button>
  return (
    <span key={item.value} className="yuani-breadcrumb-item" aria-current={last ? 'page' : undefined}>
      {text}
    </span>
  )
}

type MenuProps = {
  rows: readonly BreadcrumbLink[]
  label: string
  content: ReactNode
  sibling?: boolean
  onSelect?: (value: string) => void
}

function PathMenu({ rows, label, content, sibling, onSelect }: MenuProps) {
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, expand] = useState(false)
  const reverse = useRef(false)

  function close() {
    expand(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function options() {
    return Array.from(panel.current!.querySelectorAll<HTMLElement>('a[href],button:enabled'))
  }
  useLayoutEffect(() => {
    const popup = panel.current!
    if (!open) {
      if (popup.hidePopover && popup.matches(':popover-open')) popup.hidePopover()
      return
    }
    popup.style.removeProperty('max-height')
    const cleanup = anchorPopover(trigger.current!, popup, () => expand(false), { width: 210 })
    ;(options().at(reverse.current ? -1 : 0) ?? popup).focus({ preventScroll: true })
    return cleanup
  }, [open, rows.length])

  function navigate(e: KeyboardEvent<HTMLElement>) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent?.isComposing) return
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
  function select(value: string) {
    close()
    onSelect?.(value)
  }
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="yuani-breadcrumb-item"
        data-siblings={sibling || undefined}
        aria-label={label}
        aria-expanded={open}
        aria-controls={uid}
        onKeyDown={navigate}
        onClick={() => {
          reverse.current = false
          expand(!open)
        }}
      >
        {content}
      </button>
      <div
        ref={panel}
        className="yuani-select-popup yuani-breadcrumb-popup"
        popover="manual"
        role="group"
        aria-label={label}
        id={uid}
        tabIndex={-1}
        inert={!open}
        onKeyDown={navigate}
        data-open={open || undefined}
      >
        {rows.map(node => entry(node, false, node.href || onSelect ? select : undefined))}
      </div>
    </>
  )
}

export function Breadcrumb({
  items,
  onChange,
  onSiblingChange,
  maxItems = 4,
  itemsBeforeCollapse = 1,
  collapsedContent,
  collapseMode = 'menu',
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  separator,
  className,
  'aria-label': label,
  ...props
}: BreadcrumbProps) {
  const { t } = useYuaniLocale()
  const [local, setLocal] = useState(defaultExpanded)
  const limit = Number.isFinite(maxItems) ? Math.max(3, Math.floor(maxItems)) : 4
  const before = Number.isFinite(itemsBeforeCollapse) ? Math.max(1, Math.min(limit - 2, Math.floor(itemsBeforeCollapse))) : 1
  const folded = items.length > limit ? items.slice(before, before + items.length - limit + 1) : []
  const inline = collapseMode === 'inline'
  const shown = inline && (expanded ?? local)
  const visible = folded.length
    ? [...items.slice(0, before), null, ...items.slice(shown ? before : before + folded.length)]
    : items
  return (
    <nav
      {...props}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : t('面包屑'))}
      className={['yuani-breadcrumb', className].filter(Boolean).join(' ')}
    >
      <ol role="list">
        {visible.map((item, index) => {
          const siblings = item?.siblings?.filter(link => link.value !== item.value)
          return (
            <li key={item ? (siblings?.length ? 'siblings-' + index : 'page-' + item.value) : 'more'}>
              {index > 0 && (
                <span className="yuani-breadcrumb-separator" aria-hidden>
                  {separator ?? <ChevronRight size={14} />}
                </span>
              )}
              {item ? (
                <>
                  {entry(item, index === visible.length - 1, onChange)}
                  {!item.disabled && !!siblings?.length && (
                    <PathMenu
                      sibling
                      rows={siblings}
                      label={t('切换「{label}」的同级页面', {label: item.label})}
                      content={<ChevronDown size={15} aria-hidden />}
                      onSelect={onSiblingChange ? value => onSiblingChange(value, item.value) : onChange}
                    />
                  )}
                </>
              ) : inline ? (
                <button type="button" className="yuani-breadcrumb-item"
                  aria-expanded={shown} aria-label={shown ? t('收起路径') : t('展开完整路径')}
                  onClick={() => {
                    if (expanded === undefined) setLocal(!shown)
                    onExpandedChange?.(!shown)
                  }}>
                  {shown ? t('收起路径') : collapsedContent ?? <Ellipsis size={17} aria-hidden />}
                </button>
              ) : (
                <PathMenu
                  rows={folded}
                  label={t('显示更多层级')}
                  content={collapsedContent ?? <Ellipsis size={17} aria-hidden />}
                  onSelect={onChange}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
