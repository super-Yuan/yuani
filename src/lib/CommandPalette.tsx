import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { CornerDownLeft, Search, SearchX, X } from 'lucide-react'
import { Dialog } from './Overlay.tsx'

export type CommandItem = {
  value: string
  label: string
  group?: string
  description?: string
  keywords?: readonly string[]
  icon?: ReactNode
  disabled?: boolean
}

export type CommandPaletteProps = {
  items: readonly CommandItem[]
  maxResults?: number
  onSelect?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  triggerLabel?: string
  placeholder?: string
  emptyText?: string
  shortcut?: boolean
  disabled?: boolean
  className?: string
}

function commands(items: readonly CommandItem[], query: string, limit: number) {
  const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  const groups = new Map<string, CommandItem[]>()
  let count = 0
  for (const item of items) {
    if (words[0]) {
      const haystack = [item.label, item.group, item.description, ...(item.keywords ?? [])]
        .join(' ')
        .normalize('NFKC')
        .toLowerCase()
      if (!words.every((word) => haystack.includes(word))) continue
    }
    if (++count > limit) break
    const group = item.group ?? ''
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push(item)
  }
  return { groups: Array.from(groups), more: count > limit }
}

export function CommandPalette({
  items,
  maxResults = Infinity,
  onSelect,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  title = '命令面板',
  triggerLabel = '搜索命令',
  placeholder = '输入名称或关键词',
  emptyText = '没有匹配的命令',
  shortcut = false,
  disabled,
  className,
}: CommandPaletteProps) {
  const [local, setLocal] = useState(defaultOpen)
  const [query, setQuery] = useState('')
  const [chosen, choose] = useState<string>()
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const open = !disabled && (controlled ?? local)
  const { groups, more } = open
    ? commands(items, query, Math.max(1, Math.trunc(maxResults)))
    : { groups: [], more: false }
  const enabled = groups.flatMap(([, entries]) => entries.filter((item) => !item.disabled))
  const active = enabled.find((item) => item.value === chosen) ?? enabled[0]
  const activeId = uid + '-option-' + enabled.indexOf(active)

  function toggle(next: boolean) {
    if (controlled === undefined) setLocal(next)
    onOpenChange?.(next)
  }
  function run(item: CommandItem) {
    if (item.disabled || !open) return
    toggle(false)
    onSelect?.(item.value)
  }
  function edit(text: string) {
    setQuery(text)
    choose(undefined)
    if (list.current) list.current.scrollTop = 0
  }
  useLayoutEffect(() => {
    if (!open) edit('')
  }, [open])
  useLayoutEffect(() => {
    if (open && active)
      list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [open, active?.value, query])

  // Let the focused trigger win over other mounted examples. Otherwise prefer
  // the first on-screen palette. Never open a second dialog over a modal.
  useLayoutEffect(() => {
    if (!shortcut || disabled) return
    function press(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== 'k'
      )
        return
      if (!open) {
        if (document.querySelector('dialog[open]')) return
        const buttons = Array.from(
          document.querySelectorAll<HTMLButtonElement>('button[data-yuani-shortcut="k"]:enabled'),
        ).filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
        const preferred =
          buttons.find((el) => el === document.activeElement) ??
          buttons.find((el) => {
            const box = el.getBoundingClientRect()
            return box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0
          }) ??
          buttons[0]
        if (preferred !== trigger.current) return
      } else if (!search.current?.closest('dialog')?.contains(document.activeElement)) return
      event.preventDefault()
      toggle(!open)
    }
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  }, [shortcut, disabled, open, onOpenChange, controlled])

  return (
    <div className={['yuani-command', className].filter(Boolean).join(' ')}>
      <button
        type="button"
        ref={trigger}
        className="yuani-command-trigger"
        data-yuani-shortcut={shortcut ? 'k' : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => toggle(true)}
      >
        <Search size={17} aria-hidden />
        <span>{triggerLabel}</span>
        {shortcut && <kbd>Ctrl / ⌘ K</kbd>}
      </button>
      <Dialog
        open={open}
        onOpenChange={toggle}
        title={title}
        initialFocus={search}
        className="yuani-command-dialog"
        footer={
          <div className="yuani-command-guide">
            <span role="status">{more ? '结果较多，请继续输入' : enabled.length + ' 项可用'}</span>
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> 选择
            </span>
            <span>
              <kbd>Enter</kbd> 执行
            </span>
            <span>
              <kbd>Esc</kbd> 关闭
            </span>
          </div>
        }
      >
        <div className="yuani-command-search">
          <Search aria-hidden size={18} />
          <input
            ref={search}
            type="text"
            role="combobox"
            aria-label={placeholder}
            autoComplete="off"
            placeholder={placeholder}
            value={query}
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={uid + '-list'}
            aria-activedescendant={active ? activeId : undefined}
            onChange={(event) => edit(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.altKey || event.metaKey || event.ctrlKey)
                return
              if (event.key === 'Enter') {
                event.preventDefault()
                if (active) run(active)
                return
              }
              if (!enabled.length || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key))
                return
              event.preventDefault()
              const i = enabled.indexOf(active)
              const next =
                event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? enabled.length - 1
                    : (i + (event.key === 'ArrowUp' ? -1 : 1) + enabled.length) % enabled.length
              choose(enabled[next].value)
            }}
          />
          {query && (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => {
                edit('')
                search.current?.focus()
              }}
            >
              <X aria-hidden size={15} />
            </button>
          )}
        </div>
        <div
          ref={list}
          role="listbox"
          id={uid + '-list'}
          aria-label="命令列表"
          className="yuani-command-list"
        >
          {groups.map(([name, entries]) => (
            <div key={name} role="group" aria-label={name || '命令'}>
              {name && (
                <div aria-hidden className="yuani-command-section">
                  {name}
                </div>
              )}
              {entries.map((item) => (
                <div
                  key={item.value}
                  role="option"
                  aria-disabled={!!item.disabled}
                  aria-selected={active === item}
                  id={active === item ? activeId : undefined}
                  onPointerMove={(event) => {
                    if (
                      !item.disabled &&
                      event.pointerType === 'mouse' &&
                      (event.movementX || event.movementY)
                    )
                      choose(item.value)
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => run(item)}
                >
                  {item.icon && (
                    <span className="yuani-command-icon" aria-hidden>
                      {item.icon}
                    </span>
                  )}
                  <span>
                    {item.label}
                    {item.description && <small>{item.description}</small>}
                  </span>
                  {active === item && <CornerDownLeft size={15} aria-hidden />}
                </div>
              ))}
            </div>
          ))}
        </div>
        {!groups.length && (
          <div role="status" className="yuani-command-empty">
            <SearchX size={24} aria-hidden />
            {emptyText}
          </div>
        )}
      </Dialog>
    </div>
  )
}
