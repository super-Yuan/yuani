import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type Key,
  type ReactNode,
} from 'react'
import { ChevronDown, Check, Inbox } from 'lucide-react'

export type GroupedListProps<T> = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  mode: 'grouped' | 'indexed'
  items: readonly T[]
  groupBy: (item: T, index: number) => string
  renderItem: (item: T, index: number) => ReactNode
  rowKey?: (item: T, index: number) => Key
  isItemDisabled?: (item: T, index: number) => boolean
  selectedKey?: Key | null
  defaultSelectedKey?: Key | null
  onItemSelect?: (item: T, index: number) => void
  expandedGroups?: readonly string[]
  defaultExpandedGroups?: readonly string[]
  onExpandedChange?: (groups: string[]) => void
  onIndexChange?: (group: string) => void
  height?: number
  disabled?: boolean
  empty?: ReactNode
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
  const from = event.target as HTMLButtonElement
  if (!from.matches('button.ygl-heading, button.ygl-item')) return
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      'button.ygl-heading:enabled,button.ygl-item:enabled',
    ),
  ).filter((button) => !button.closest('[inert]'))
  const at = buttons.indexOf(from)
  const index =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? buttons.length - 1
        : at + (event.key === 'ArrowDown' ? 1 : -1)
  event.preventDefault()
  buttons[index]?.focus()
}

export function GroupedList<T>({
  mode,
  items,
  groupBy,
  renderItem,
  rowKey,
  isItemDisabled,
  selectedKey,
  defaultSelectedKey = null,
  onItemSelect,
  expandedGroups,
  defaultExpandedGroups,
  onExpandedChange,
  onIndexChange,
  height,
  disabled,
  empty = '暂无内容',
  className,
  'aria-label': label,
  ...props
}: GroupedListProps<T>) {
  const indexed = mode === 'indexed'
  const viewport = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const target = useRef<number | null>(null)
  const id = useId()
  const [picked, setPicked] = useState<Key | null>(defaultSelectedKey)
  const [open, setOpen] = useState(defaultExpandedGroups)
  const [current, activate] = useState('')
  const byName = new Map<string, number[]>()
  items.forEach((item, i) => {
    const name = groupBy(item, i)?.trim() || '未分组'
    const group = byName.get(name)
    if (group) group.push(i)
    else byName.set(name, [i])
  })
  const names = Array.from(byName.keys())
  const expanded = new Set(expandedGroups ?? open ?? names)
  const selected = selectedKey === undefined ? picked : selectedKey
  const active = byName.has(current) ? current : names[0]
  const extent =
    height !== undefined && Number.isFinite(height) && height > 0 ? height : indexed ? 300 : undefined

  function toggle(name: string) {
    if (expanded.has(name)) expanded.delete(name)
    else expanded.add(name)
    const next = Array.from(expanded)
    if (expandedGroups === undefined) setOpen(next)
    onExpandedChange?.(next)
  }
  function reveal(top: number, group: string) {
    const view = viewport.current!
    // Several short groups may share the last possible scroll position.
    // Preserve the explicit selection when the browser clamps the target.
    const y = Math.max(0, Math.min(top, view.scrollHeight - view.clientHeight))
    if (indexed) {
      target.current = Math.abs(view.scrollTop - y) >= 1 ? y : null
      activate(group)
    }
    view.scrollTo({ top: y })
  }
  function jump(index: number) {
    const entry = viewport.current!.children[index] as HTMLElement
    if (!entry || disabled) return
    reveal(entry.offsetTop, names[index])
    onIndexChange?.(names[index])
  }
  function syncScroll() {
    const view = viewport.current!
    if (target.current !== null) {
      if (Math.abs(view.scrollTop - target.current) < 1) target.current = null
      return
    }
    let i = 0
    while (
      i + 1 < view.children.length &&
      (view.children[i + 1] as HTMLElement).offsetTop <= view.scrollTop + 1
    )
      i++
    if (view.scrollTop > 0 && view.scrollTop + view.clientHeight >= view.scrollHeight - 1)
      i = names.length - 1
    activate(names[i] ?? '')
  }
  function interrupt() {
    target.current = null
  }
  function navigate(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? names.length - 1
          : index + (e.key === 'ArrowDown' ? 1 : -1)
    e.preventDefault()
    if (!names[next]) return
    const button = rail.current!.children[next] as HTMLButtonElement
    button.focus({ preventScroll: true })
    jump(next)
  }
  useLayoutEffect(() => {
    const bar = rail.current
    const button = bar?.querySelector<HTMLButtonElement>('[aria-current]')
    if (!bar || !button) return
    const bottom = button.offsetTop + button.offsetHeight
    if (button.offsetTop < bar.scrollTop) bar.scrollTop = button.offsetTop
    else if (bottom > bar.scrollTop + bar.clientHeight) bar.scrollTop = bottom - bar.clientHeight
  }, [active, indexed, names.length, extent])
  useLayoutEffect(() => {
    const view = viewport.current
    const row = view?.querySelector<HTMLElement>('.ygl-item[aria-pressed="true"]')
    if (!view || !row || row.closest('[inert]')) return
    const section = row.closest('section')!
    const head = section.firstElementChild
    const rect = view.getBoundingClientRect()
    const box = row.getBoundingClientRect()
    const top = rect.top + (indexed && head ? head.clientHeight : 0)
    const delta = box.top < top ? box.top - top : Math.max(0, box.bottom - rect.bottom)
    reveal(view.scrollTop + delta, section.dataset.group!)
  }, [selected, indexed, items.length, extent])

  return (
    <div
      {...props}
      role="region"
      aria-label={label ?? (indexed ? '索引列表' : '分组列表')}
      aria-disabled={disabled || undefined}
      className={['yuani-grouped-list', className].filter(Boolean).join(' ')}
      data-mode={mode}
    >
      {!items.length ? (
        <div className="ygl-empty" role="status">
          <Inbox size={24} aria-hidden />
          {empty}
        </div>
      ) : (
        <>
          <div
            className="ygl-view"
            ref={viewport}
            style={{ maxHeight: extent }}
            onKeyDownCapture={interrupt}
            onKeyDown={moveFocus}
            onScroll={indexed ? syncScroll : undefined}
            onPointerDown={interrupt}
            onWheel={interrupt}
            onTouchStart={interrupt}
          >
            {names.map((name, g) => {
              const rows = byName.get(name)!
              const shown = indexed || expanded.has(name)
              const heading = id + '-head-' + g
              const panel = id + '-body-' + g
              const caption = (
                <>
                  <span>{name}</span>
                  <small>{rows.length}</small>
                </>
              )
              return (
                <section
                  key={name}
                  data-group={name}
                  data-active={(indexed && name === active) || undefined}
                >
                  {indexed ? (
                    <div className="ygl-heading" id={heading}>
                      {caption}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="ygl-heading"
                      id={heading}
                      aria-expanded={shown}
                      aria-controls={panel}
                      disabled={disabled}
                      onClick={() => toggle(name)}
                    >
                      {caption}
                      <ChevronDown aria-hidden size={16} />
                    </button>
                  )}
                  <div className="ygl-body" id={panel} aria-hidden={!shown} inert={!shown}>
                    <ul aria-labelledby={heading} role="list">
                      {rows.map((i) => {
                        const item = items[i]
                        const key = rowKey?.(item, i) ?? i
                        const checked = key === selected
                        const content = renderItem(item, i)
                        return (
                          <li key={key}>
                            {onItemSelect ? (
                              <button
                                type="button"
                                className="ygl-item"
                                disabled={disabled || isItemDisabled?.(item, i)}
                                aria-pressed={checked}
                                onClick={() => {
                                  if (selectedKey === undefined) setPicked(key)
                                  onItemSelect(item, i)
                                }}
                              >
                                <span>{content}</span>
                                <Check aria-hidden size={16} />
                              </button>
                            ) : (
                              <div className="ygl-item">{content}</div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </section>
              )
            })}
          </div>
          {indexed && (
            <div
              role="group"
              className="ygl-rail"
              ref={rail}
              style={{ maxHeight: extent }}
              aria-label="分组索引"
            >
              {names.map((name, i) => (
                <button
                  type="button"
                  key={name}
                  disabled={disabled}
                  tabIndex={name === active ? 0 : -1}
                  aria-current={name === active ? 'location' : undefined}
                  aria-controls={id + '-body-' + i}
                  aria-label={'定位到' + name}
                  title={name}
                  onClick={() => jump(i)}
                  onKeyDown={(e) => navigate(e, i)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
