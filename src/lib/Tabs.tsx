import {
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { Ellipsis, Plus, X } from 'lucide-react'
import { anchorPopover } from './popover.ts'

export type TabItem = {
  value: string
  label: ReactNode
  panel: ReactNode
  disabled?: boolean
  closable?: boolean
}

export type TabsProps = Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onChange' | 'defaultValue' | 'onClose'
> & {
  items: readonly TabItem[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  variant?: 'line' | 'segmented'
  orientation?: 'horizontal' | 'vertical'
  overflow?: 'scroll' | 'menu'
  closable?: boolean
  reorderable?: boolean
  onClose?: (value: string) => void
  onAdd?: () => void
  onReorder?: (items: TabItem[]) => void
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'line',
  orientation = 'horizontal',
  overflow = 'scroll',
  closable,
  reorderable,
  onClose,
  onAdd,
  onReorder,
  className,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: TabsProps) {
  const uid = useId()
  const list = useRef<HTMLDivElement>(null)
  const vertical = orientation === 'vertical'
  const add = useRef<HTMLButtonElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const drag = useRef<string | undefined>(undefined)
  const [drop, setDrop] = useState<string>()
  const [overflowing, setOverflowing] = useState(false)
  const [show, setShow] = useState(false)
  const hasMenu = overflow === 'menu' && overflowing
  const [local, setLocal] = useState(defaultValue)
  const enabled = items.flatMap((item, i) => (item.disabled ? [] : [i]))
  const selected = items.findIndex((item) => item.value === (value ?? local) && !item.disabled)
  const index = selected >= 0 ? selected : (enabled[0] ?? -1)
  const current = items[index]?.value
  const previous = useRef(index)

  // The accent follows the actual label width, including icon, counter and font changes.
  useLayoutEffect(() => {
    const bar = list.current!
    const tabs = bar.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')
    const active = tabs[index]
    if (!active) {
      setOverflowing(false)
      bar.removeAttribute('data-ready')
      return
    }
    const align = () => {
      if (!bar.clientWidth) return
      bar.style.setProperty('--yuani-tab-x', active.offsetLeft + 'px')
      const closer = active.nextElementSibling?.classList.contains('yuani-tab-close')
        ? (active.nextElementSibling as HTMLElement)
        : undefined
      const width = active.offsetWidth + (closer && !vertical ? closer.offsetWidth : 0)
      bar.style.setProperty('--yuani-tab-width', String(width))
      bar.style.setProperty('--yuani-tab-y', active.offsetTop + 'px')
      bar.style.setProperty('--yuani-tab-height', active.offsetHeight + 'px')
      setOverflowing(
        vertical ? bar.scrollHeight > bar.clientHeight + 1 : bar.scrollWidth > bar.clientWidth + 1,
      )
      if (vertical) {
        const y = active.offsetTop - bar.scrollTop
        if (y < 0) bar.scrollTop += y - 4
        else if (y + active.offsetHeight > bar.clientHeight)
          bar.scrollTop += y + active.offsetHeight - bar.clientHeight + 4
        bar.dataset.ready = ''
        return
      }
      const delta = active.offsetLeft - bar.scrollLeft
      if (delta < 0) bar.scrollLeft += delta - 4
      else if (delta + width > bar.clientWidth) bar.scrollLeft += delta + width - bar.clientWidth + 4
      bar.dataset.ready = ''
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(bar)
    tabs.forEach((tab) => observer.observe(tab))
    return () => observer.disconnect()
  }, [
    current,
    index,
    items.length,
    variant,
    vertical,
    closable,
    overflow,
    items.map((t) => t.value).join('|'),
  ])

  useLayoutEffect(() => {
    const popup = menu.current
    if (!show || !hasMenu || !popup || !more.current) {
      if (popup?.hidePopover && popup.matches(':popover-open')) popup.hidePopover()
      if (!hasMenu) setShow(false)
      return
    }
    const stop = anchorPopover(more.current, popup, () => setShow(false), {
      width: 212,
      maxHeight: 300,
    })
    popup.querySelector<HTMLButtonElement>('button[aria-current=true]')?.focus()
    return stop
  }, [show, hasMenu])

  useLayoutEffect(() => {
    const group = list.current!.parentElement!
    group.style.setProperty('--yuani-tab-slide', index < previous.current ? '-8px' : '8px')
    previous.current = index
  }, [index])

  function activate(i: number) {
    const tab = items[i]
    if (!tab || tab.disabled || tab.value === current) return
    if (value === undefined) setLocal(tab.value)
    onChange?.(tab.value)
  }

  function close(i: number) {
    const item = items[i]
    if (!onClose || item.disabled || !(item.closable ?? closable)) return
    const next = enabled.find((n) => n > i) ?? enabled.filter((n) => n < i).at(-1)
    if (i === index && next !== undefined) activate(next)
    onClose(item.value)
    if (next !== undefined)
      list.current
        ?.querySelectorAll<HTMLButtonElement>(':scope > [role=tab]')
        [i === index ? next : index]?.focus({ preventScroll: true })
    else (add.current ?? more.current)?.focus()
  }
  function move(from: number, to: number) {
    drag.current = undefined
    setDrop(undefined)
    if (
      !onReorder ||
      !reorderable ||
      from === to ||
      !items[from] ||
      !items[to] ||
      items[from].disabled ||
      items[to].disabled
    )
      return
    const next = [...items]
    next.splice(to, 0, ...next.splice(from, 1))
    onReorder(next)
  }

  function navigate(e: KeyboardEvent<HTMLButtonElement>, from: number) {
    const pos = enabled.indexOf(from)
    if (pos < 0 || e.ctrlKey || e.metaKey) return
    if (e.key === 'Delete' && onClose) {
      e.preventDefault()
      close(from)
      return
    }
    if (vertical ? ['ArrowLeft', 'ArrowRight'].includes(e.key) : ['ArrowUp', 'ArrowDown'].includes(e.key))
      return
    let target: number
    switch (e.key) {
      case 'Home':
        target = enabled[0]
        break
      case 'End':
        target = enabled[enabled.length - 1]
        break
      case 'ArrowDown':
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'ArrowRight': {
        const rtl = getComputedStyle(list.current!).direction === 'rtl'
        const step = vertical ? (e.key === 'ArrowDown' ? 1 : -1) : (e.key === 'ArrowRight') !== rtl ? 1 : -1
        target = enabled[(pos + step + enabled.length) % enabled.length]
        break
      }
      default:
        return
    }
    if (e.altKey) {
      if (reorderable && onReorder) {
        e.preventDefault()
        move(from, target)
      }
      return
    }
    e.preventDefault()
    list
      .current!.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')
      [target].focus({ preventScroll: true })
    activate(target)
  }

  return (
    <div
      {...props}
      className={['yuani-tabs', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-orientation={orientation}
      data-tools={!!onAdd || hasMenu || undefined}
    >
      <div
        role="tablist"
        aria-orientation={orientation}
        ref={list}
        className="yuani-tab-list"
        aria-label={label}
        aria-labelledby={labelledBy}
      >
        {items.map((item, i) => (
          <Fragment key={item.value}>
            <button
              draggable={!!(reorderable && onReorder && !item.disabled)}
              data-drop={drop === item.value || undefined}
              data-closable={(!!onClose && !item.disabled && (item.closable ?? closable)) || undefined}
              onDragStart={(e) => {
                if (!reorderable || !onReorder || item.disabled) return
                drag.current = item.value
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', item.value)
              }}
              onDragOver={(e) => {
                if (drag.current === undefined || item.disabled) return
                e.preventDefault()
                setDrop(item.value)
              }}
              onDrop={(e) => {
                if (drag.current === undefined) return
                e.preventDefault()
                move(
                  items.findIndex((t) => t.value === drag.current),
                  i,
                )
              }}
              onDragEnd={() => {
                drag.current = undefined
                setDrop(undefined)
              }}
              type="button"
              role="tab"
              aria-keyshortcuts={onClose && !item.disabled && (item.closable ?? closable) ? 'Delete' : undefined}
              id={uid + '-tab-' + i}
              aria-controls={uid + '-panel-' + i}
              aria-selected={index === i}
              tabIndex={index === i ? 0 : -1}
              disabled={item.disabled}
              onClick={() => activate(i)}
              onKeyDown={(e) => navigate(e, i)}
            >
              {item.label}
            </button>
            {onClose && !item.disabled && (item.closable ?? closable) && (
              <button
                type="button"
                className="yuani-tab-close"
                tabIndex={-1}
                aria-label={'关闭 ' + (typeof item.label === 'string' ? item.label : '标签 ' + (i + 1))}
                onClick={() => close(i)}
              >
                <X size={14} />
              </button>
            )}
          </Fragment>
        ))}
      </div>
      {(onAdd || hasMenu) && (
        <div className="yuani-tab-tools">
          {onAdd && (
            <button type="button" ref={add} aria-label="新增标签" onClick={() => onAdd()}>
              <Plus size={17} />
            </button>
          )}
          {hasMenu && (
            <>
              <button
                type="button"
                ref={more}
                aria-haspopup="menu"
                aria-label="更多标签"
                aria-expanded={show}
                onClick={() => setShow(!show)}
              >
                <Ellipsis size={17} />
              </button>
              <div
                role="menu"
                aria-label="全部标签"
                ref={menu}
                popover="manual"
                className="yuani-tab-menu"
                data-open={show || undefined}
                onKeyDown={(e) => {
                  const buttons = Array.from(
                    e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'),
                  )
                  const pos = buttons.indexOf(e.target as HTMLButtonElement)
                  if (e.key === 'Escape' || e.key === 'Tab') {
                    setShow(false)
                    more.current?.focus()
                    if (e.key === 'Tab') return
                  } else if (e.key === 'Home') buttons[0]?.focus()
                  else if (e.key === 'End') buttons.at(-1)?.focus()
                  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp')
                    buttons[
                      (pos + buttons.length + (e.key === 'ArrowDown' ? 1 : -1)) % buttons.length
                    ]?.focus()
                  else return
                  e.preventDefault()
                  e.stopPropagation()
                }}
              >
                {items.map((item, i) => (
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    key={item.value}
                    aria-current={index === i || undefined}
                    disabled={item.disabled}
                    onClick={() => {
                      setShow(false)
                      activate(i)
                      list.current
                        ?.querySelectorAll<HTMLButtonElement>(':scope > [role=tab]')
                        [i]?.focus({ preventScroll: true })
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {items.map((item, i) => (
        <div
          key={item.value}
          role="tabpanel"
          aria-labelledby={uid + '-tab-' + i}
          id={uid + '-panel-' + i}
          tabIndex={0}
          hidden={i !== index}
          className="yuani-tab-panel"
        >
          {item.panel}
        </div>
      ))}
    </div>
  )
}
