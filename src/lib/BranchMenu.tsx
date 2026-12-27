import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import type { DropdownItem, DropdownProps } from './Dropdown.tsx'

type Props = Pick<
  DropdownProps,
  | 'items'
  | 'activeValue'
  | 'onSelect'
  | 'selectedValues'
  | 'defaultSelectedValues'
  | 'multiple'
  | 'onValuesChange'
  | 'searchable'
> & { close: () => void }
type Option = { item: DropdownItem; path: string }

function filterMenu(items: readonly DropdownItem[], keyword: string, path = '', blocked = false): Option[] {
  return items.flatMap((item) => {
    const label = path ? path + ' / ' + item.label : item.label
    if (item.children?.length) return filterMenu(item.children, keyword, label, blocked || item.disabled)
    if (!label.toLocaleLowerCase().includes(keyword)) return []
    return [{ item: blocked ? { ...item, disabled: true } : item, path }]
  })
}

export function BranchMenu({
  items,
  activeValue,
  onSelect,
  multiple,
  selectedValues,
  defaultSelectedValues = [],
  onValuesChange,
  searchable,
  close,
}: Props) {
  const box = useRef<HTMLSpanElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [trail, setTrail] = useState<string[]>([])
  const [text, setText] = useState('')
  const [local, setLocal] = useState<readonly string[]>(defaultSelectedValues)
  const values = selectedValues ?? local
  const focus = useRef<string | undefined>(undefined)
  let current = items
  const path: DropdownItem[] = []
  for (const value of trail) {
    const branch = current.find((item) => !item.disabled && item.value === value)
    if (!branch?.children?.length) break
    path.push(branch)
    current = branch.children
  }
  const keyword = text.trim().toLocaleLowerCase()
  const choices = keyword ? filterMenu(items, keyword) : current.map((item) => ({ item, path: '' }))
  const parent = path.at(-1)
  useLayoutEffect(() => {
    const popup = box.current?.closest('[popover]')
    if (!popup) return
    function reset() {
      if (!popup?.hasAttribute('data-open')) {
        setText('')
        setTrail([])
      }
    }
    const observer = new MutationObserver(reset)
    observer.observe(popup, {
      attributes: true,
      attributeFilter: ['data-open'],
    })
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    const host = box.current!
    host.scrollTop = 0
    if (focus.current === undefined) return
    const options = Array.from(host.querySelectorAll<HTMLButtonElement>('button[data-choice]:enabled'))
    const target =
      options.find((b) => b.dataset.choice === focus.current) ??
      options[0] ??
      host.querySelector<HTMLButtonElement>('button:enabled')
    focus.current = undefined
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest' })
  }, [trail, text])
  function back() {
    if (!parent) return
    focus.current = parent.value
    setTrail(path.slice(0, -1).map((item) => item.value))
  }
  function pick(item: DropdownItem) {
    if (item.disabled) return
    if (item.children?.length) {
      focus.current = ''
      setTrail([...path.map((entry) => entry.value), item.value])
      return
    }
    if (multiple) {
      const next = values.includes(item.value)
        ? values.filter((v) => v !== item.value)
        : [...values, item.value]
      if (selectedValues === undefined) setLocal(next)
      onValuesChange?.(next)
    } else close()
    onSelect?.(item.value)
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
    const input = e.target === search.current
    const index = buttons.indexOf(e.target as HTMLButtonElement)
    const target = buttons[index]
    if (e.key === 'Escape' && text) {
      setText('')
      search.current?.focus()
    } else if ((e.key === 'Escape' || (e.key === 'ArrowLeft' && !input)) && parent) back()
    else if (e.key === 'ArrowRight' && target?.hasAttribute('data-branch')) target.click()
    else if (e.key === 'Enter' && input) buttons.find((b) => b.hasAttribute('data-choice'))?.click()
    else if (e.key === 'ArrowDown') buttons[(index + 1) % buttons.length]?.focus()
    else if (e.key === 'ArrowUp') {
      if (index === 0 && search.current) search.current.focus()
      else buttons[index <= 0 ? buttons.length - 1 : index - 1]?.focus()
    } else if (e.key === 'Home' && !input) buttons[0]?.focus()
    else if (e.key === 'End' && !input) buttons.at(-1)?.focus()
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  return (
    <span className="yuani-dropdown-list yuani-branch-menu" ref={box} onKeyDown={navigate}>
      {searchable && (
        <span className="yuani-branch-search">
          <Search size={15} aria-hidden />
          <input
            type="search"
            value={text}
            ref={search}
            placeholder="搜索菜单"
            aria-label="搜索菜单"
            onChange={(e) => setText(e.target.value)}
          />
        </span>
      )}
      {parent && !keyword && (
        <button
          type="button"
          role="menuitem"
          tabIndex={-1}
          className="yuani-branch-back"
          aria-label={'返回上一级 · ' + parent.label}
          onClick={back}
        >
          <ChevronLeft size={15} aria-hidden />
          {parent.label}
        </button>
      )}
      <span className="yuani-branch-items" key={parent?.value ?? 'root'}>
        {choices.map(({ item, path: prefix }) => {
          const branch = !!item.children?.length
          const checked = multiple && !branch && values.includes(item.value)
          const active = !multiple && item.value === activeValue
          return (
            <button
              type="button"
              role={multiple && !branch ? 'menuitemcheckbox' : 'menuitem'}
              key={item.value}
              tabIndex={-1}
              aria-checked={multiple && !branch ? checked : undefined}
              aria-current={active || undefined}
              disabled={item.disabled}
              data-choice={item.value}
              data-branch={branch || undefined}
              data-divider={item.divider || undefined}
              data-danger={item.danger || undefined}
              onClick={() => pick(item)}
            >
              {item.icon != null && (
                <span className="yuani-action-icon" aria-hidden>
                  {item.icon}
                </span>
              )}
              <span>
                {prefix && <small>{prefix}</small>}
                {item.label}
              </span>
              {branch ? (
                <ChevronRight size={16} aria-hidden />
              ) : (
                (checked || active) && <Check size={16} aria-hidden />
              )}
            </button>
          )
        })}
        {!choices.length && <span role="status">无匹配菜单项</span>}
      </span>
    </span>
  )
}
