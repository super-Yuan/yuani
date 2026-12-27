import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { SearchInput } from './SearchInput.tsx'
import { TreeSurface, type TreeProps } from './Tree.tsx'
import { treeChecks } from './treeChecks.ts'

export type CheckTreeProps = Omit<TreeProps, 'value' | 'defaultValue' | 'onChange'> & {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  checkStrictly?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  name?: string
  form?: string
}

const empty: readonly string[] = []

export function CheckTree({
  items,
  value,
  defaultValue = empty,
  onChange,
  checkStrictly = false,
  searchable = true,
  searchPlaceholder = '搜索节点',
  expanded,
  defaultExpanded = empty,
  onExpandedChange,
  disabled,
  name,
  form,
  className,
  id,
  style,
  'aria-label': label = '勾选树',
  'aria-describedby': hint,
  ...props
}: CheckTreeProps) {
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const uid = useId()
  const [local, choose] = useState(defaultValue)
  const [open, setOpen] = useState(defaultExpanded)
  const [query, search] = useState('')
  const [matches, setMatches] = useState<readonly string[]>()
  const current = value ?? local
  const term = searchable ? query.trim().toLowerCase() : ''
  const tree = useMemo(
    () => treeChecks(items, current, checkStrictly, term),
    [items, current, checkStrictly, term],
  )
  const visible = term ? (matches ?? tree.expanded) : (expanded ?? open)
  function changeQuery(next: string) {
    search(next)
    setMatches(undefined)
  }
  function expand(keys: string[]) {
    if (term) setMatches(keys)
    else {
      if (expanded === undefined) setOpen(keys)
      onExpandedChange?.(keys)
    }
  }
  function toggle(key: string) {
    const next = tree.toggle(key)
    if (value === undefined) choose(next)
    onChange?.(next)
  }
  function enterTree(last = false) {
    const rows = Array.from(
      root.current!.querySelectorAll<HTMLElement>('[role="treeitem"]:not([aria-disabled])'),
    ).filter((row) => !row.closest('[inert]'))
    const row = last ? rows.at(-1) : rows[0]
    row?.focus({ preventScroll: true })
    row?.firstElementChild?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  useLayoutEffect(() => {
    const owner = form ? document.getElementById(form) : root.current?.closest('form')
    function reset() {
      choose(defaultValue)
      setOpen(defaultExpanded)
      changeQuery('')
    }
    // A form listener can synchronously replace the default arrays and
    // dispose this listener during the same reset event.
    owner?.addEventListener('reset', reset, true)
    return () => owner?.removeEventListener('reset', reset, true)
  }, [form, defaultValue, defaultExpanded])
  return (
    <div
      className={['yuani-check-tree', className].filter(Boolean).join(' ')}
      ref={root}
      id={id}
      style={style}
      onKeyDown={(event) => {
        if (!term || event.defaultPrevented || event.nativeEvent.isComposing || event.key !== 'Escape')
          return
        event.preventDefault()
        event.stopPropagation()
        changeQuery('')
        input.current?.focus()
      }}
    >
      {searchable && (
        <SearchInput
          ref={input}
          aria-label={searchPlaceholder}
          disabled={disabled}
          form={form}
          value={query}
          onChange={changeQuery}
          placeholder={searchPlaceholder}
          onSearch={() => enterTree()}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              event.keyCode === 229 ||
              !['ArrowDown', 'ArrowUp'].includes(event.key)
            )
              return
            event.preventDefault()
            event.stopPropagation()
            enterTree(event.key === 'ArrowUp')
          }}
        />
      )}
      {term && tree.nodes.length > 0 && (
        <span className="yuani-check-notice" role="status" id={uid}>
          仅勾选搜索结果中的节点，其他选择保持不变。
        </span>
      )}
      {tree.nodes.length ? (
        <TreeSurface
          {...props}
          aria-label={label}
          aria-describedby={[hint, term ? uid : ''].filter(Boolean).join(' ') || undefined}
          items={tree.nodes}
          disabled={disabled}
          value={tree.checked[0]}
          onChange={toggle}
          expanded={visible}
          onExpandedChange={expand}
          checked={(node) => tree.states.get(node.value)!.mark}
          renderLabel={(node) => {
            const { mark, count, total, direct } = tree.states.get(node.value)!
            const at = term ? node.label.toLowerCase().indexOf(term) : -1
            return (
              <>
                <span className="yuani-check-square" aria-hidden>
                  {mark === 'mixed' ? (
                    <Minus size={13} strokeWidth={3} />
                  ) : mark ? (
                    <Check size={13} strokeWidth={3} />
                  ) : null}
                </span>
                {node.icon != null && (
                  <span className="yuani-check-icon" aria-hidden>
                    {node.icon}
                  </span>
                )}
                <span className="yuani-check-title">
                  {at < 0 ? (
                    node.label
                  ) : (
                    <>
                      {node.label.slice(0, at)}
                      <mark>{node.label.slice(at, at + term.length)}</mark>
                      {node.label.slice(at + term.length)}
                    </>
                  )}
                </span>
                {!direct && (
                  <span className="yuani-check-total" aria-hidden>
                    {count} / {total}
                  </span>
                )}
              </>
            )
          }}
        />
      ) : (
        <span className="yuani-branch-empty" role="status">
          {term ? '没有匹配的节点' : '暂无可选节点'}
        </span>
      )}
      {name &&
        tree.submittable.map((key) => (
          <input key={key} type="hidden" form={form} name={name} disabled={disabled} value={key} />
        ))}
    </div>
  )
}
