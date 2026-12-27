import { reducedMotion } from './motion.ts'
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react'

export type TransferItem = { value: string; label: string; description?: string; disabled?: boolean }
export type TransferProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'onChange' | 'defaultValue' | 'role'
> & {
  items: readonly TransferItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  titles?: readonly [string, string]
  disabled?: boolean
  searchable?: boolean
  name?: string
  form?: string
}

type Side = 0 | 1
type Selection = { query: string; keys: Set<string> }
type Move = {
  target: Side
  keys: Set<string>
  keyboard: boolean
  positions?: Map<HTMLElement, number>
}
const empty = (): Selection => ({ query: '', keys: new Set<string>() })
const noItems: readonly string[] = []

export function Transfer({
  items,
  value,
  defaultValue = noItems,
  onChange,
  titles = ['待选', '已选'],
  disabled = false,
  searchable = true,
  name,
  form,
  className,
  'aria-label': label,
  ...props
}: TransferProps) {
  const [local, setLocal] = useState(defaultValue)
  const [panels, update] = useState<[Selection, Selection]>(() => [empty(), empty()])
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef<Move>(undefined)
  const [announcement, speak] = useState('')
  const byKey = new Map(items.map((x) => [x.value, x]))
  const right = new Set((value ?? local).filter((key) => byKey.has(key)))
  const source = Array.from(byKey.values()).filter((item) => !right.has(item.value))
  const destination = Array.from(right, (key) => byKey.get(key)!)
  const groups = [source, destination].map((rows, side) => {
    const { query, keys } = panels[side]
    const term = searchable ? query.toLowerCase().trim() : ''
    const shown = term
      ? rows.filter((item) => (item.label + ' ' + (item.description ?? '')).toLowerCase().includes(term))
      : rows
    const available = shown.filter((item) => !item.disabled)
    const checked = available.filter((item) => keys.has(item.value))
    return { rows, shown, available, checked }
  })
  // Presets and controlled data can remove or lock a checked row outside a transfer.
  useLayoutEffect(() => {
    for (const side of [0, 1] as const) {
      const { query, keys } = panels[side]
      const { checked } = groups[side]
      if (checked.length !== keys.size) {
        change(side, { query, keys: new Set(checked.map((item) => item.value)) })
      }
    }
  }, [panels, groups])

  useLayoutEffect(() => {
    const owner = root.current!.querySelector('input')?.form
    function reset() {
      setLocal(defaultValue)
      update([empty(), empty()])
      speak('')
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  // Reposition surviving rows, and reveal the first newly moved item inside its own scrolling list.
  useLayoutEffect(() => {
    const to = moved.current
    if (!to) return
    moved.current = undefined
    let first: HTMLLabelElement | undefined
    let index = 0
    const host = root.current!
    const vertical = host.clientWidth < 348
    const rtl = getComputedStyle(host).direction === 'rtl'
    const ease = { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }
    for (const node of host.querySelectorAll<HTMLLabelElement>('.yuani-transfer-row')) {
      const before = to.positions?.get(node)
      if (node.dataset.side === String(to.target) && to.keys.has(node.dataset.key!)) {
        first ??= node
        if (!to.positions) break
        const sign = to.target === 1 ? -1 : 1
        const offset = vertical ? '0 ' + sign * 10 + 'px' : sign * (rtl ? -14 : 14) + 'px 0'
        node.animate?.(
          [
            { translate: offset, opacity: 0.25, backgroundColor: 'var(--yuani-primary-soft)' },
            { translate: '0 0', opacity: 1, backgroundColor: 'transparent' },
          ],
          { ...ease, delay: Math.min(4, index++) * 24, fill: 'backwards' },
        )
      } else if (before !== undefined) {
        const offset = before - node.offsetTop
        if (offset) node.animate?.([{ translate: '0 ' + offset + 'px' }, { translate: '0 0' }], ease)
      }
    }
    if (!first) return
    const list = first.parentElement!
    if (
      first.offsetTop < list.scrollTop ||
      first.offsetTop + first.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = first.offsetTop
    if (to.keyboard) first.querySelector('input')?.focus({ preventScroll: true })
  })

  function change(side: Side, next: Selection) {
    update((old) => (side === 0 ? [next, old[1]] : [old[0], next]))
  }
  function transfer(side: Side, keyboard: boolean) {
    const rows = groups[side].checked
    if (disabled || !rows.length) return
    const target = side === 0 ? 1 : 0
    const keys = new Set(rows.map((x) => x.value))
    const next = side === 0 ? [...right, ...keys] : Array.from(right).filter((key) => !keys.has(key))
    const move: Move = { target, keys, keyboard }
    // Read layout only for an actual transfer, never while typing or toggling a row.
    if (!reducedMotion(root.current)) {
      move.positions = new Map()
      for (const row of root.current!.querySelectorAll<HTMLElement>('.yuani-transfer-row')) {
        move.positions.set(row, row.offsetTop)
      }
    }
    moved.current = move
    const leftState = side === 0 ? { ...panels[0], keys: new Set<string>() } : { ...panels[0], query: '' }
    const rightState = side === 1 ? { ...panels[1], keys: new Set<string>() } : { ...panels[1], query: '' }
    update([leftState, rightState])
    speak('已将 ' + keys.size + ' 项移至' + titles[target])
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  function panel(side: Side) {
    const { rows, shown, available, checked } = groups[side]
    const { query, keys } = panels[side]
    const title = titles[side]
    const all = available.length > 0 && checked.length === available.length
    const mixed = checked.length > 0 && !all
    function filter(text: string) {
      change(side, { query: text, keys: new Set() })
    }
    return (
      <div className="yuani-transfer-panel" role="group" aria-label={title}>
        <label className="yuani-transfer-head">
          <input
            type="checkbox"
            className="yuani-checkbox"
            form={form}
            aria-label={'全选' + title}
            disabled={disabled || !available.length}
            checked={all}
            aria-checked={mixed ? 'mixed' : all}
            ref={(node) => {
              if (node) node.indeterminate = mixed
            }}
            onChange={(e) =>
              change(side, {
                query,
                keys: new Set(e.currentTarget.checked ? available.map((x) => x.value) : []),
              })
            }
          />
          <span>{title}</span>
          <span className="yuani-transfer-count" key={checked.length + '-' + shown.length}>
            {checked.length ? checked.length + ' / ' : ''}
            {shown.length}
          </span>
        </label>
        {searchable && (
          <div className="yuani-transfer-search">
            <Search size={14} aria-hidden />
            <input
              type="text"
              value={query}
              form={form}
              placeholder="搜索"
              autoComplete="off"
              aria-label={'搜索' + title}
              disabled={disabled}
              className="yuani-input"
              onChange={(e) => filter(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'Enter') e.preventDefault()
                if (e.key === 'Escape' && query) {
                  e.preventDefault()
                  e.stopPropagation()
                  filter('')
                }
              }}
            />
            {query && (
              <button
                type="button"
                aria-label={'清空' + title + '搜索'}
                disabled={disabled}
                onClick={(e) => {
                  const input = e.currentTarget.previousElementSibling as HTMLInputElement
                  filter('')
                  input.focus()
                }}
              >
                <X size={14} aria-hidden />
              </button>
            )}
          </div>
        )}
        <div className="yuani-transfer-rows">
          {shown.length ? (
            shown.map((item) => (
              <label className="yuani-transfer-row" key={item.value} data-key={item.value} data-side={side}>
                <input
                  className="yuani-checkbox"
                  type="checkbox"
                  form={form}
                  disabled={disabled || item.disabled}
                  checked={!item.disabled && keys.has(item.value)}
                  onChange={(e) => {
                    const next = new Set(keys)
                    if (e.currentTarget.checked) next.add(item.value)
                    else next.delete(item.value)
                    change(side, { query, keys: next })
                  }}
                />
                <span>
                  {item.label}
                  {item.description && <small>{item.description}</small>}
                </span>
              </label>
            ))
          ) : (
            <span className="yuani-transfer-empty">{rows.length ? '无匹配项' : '暂无选项'}</span>
          )}
        </div>
      </div>
    )
  }
  function action(side: Side) {
    const add = side === 0
    const Icon = add ? ArrowRight : ArrowLeft
    const count = groups[side].checked.length
    return (
      <button
        type="button"
        className={'yuani-button yuani-button--' + (add ? 'primary' : 'secondary')}
        aria-label={add ? '移入已选' : '移回待选'}
        disabled={disabled || !count}
        onClick={(e) => transfer(side, !e.detail)}
      >
        <Icon size={16} aria-hidden key={count ? 1 : 0} />
        <span>{add ? '移入' : '移回'}</span>
      </button>
    )
  }
  return (
    <div
      {...props}
      ref={root}
      className={['yuani-transfer', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '穿梭框')}
      aria-disabled={disabled || undefined}
    >
      <div className="yuani-transfer-layout">
        {panel(0)}
        <div className="yuani-transfer-actions">
          {action(0)}
          {action(1)}
        </div>
        {panel(1)}
      </div>
      <span className="yuani-transfer-announcement" role="status">
        {announcement}
      </span>
      {name &&
        destination.map((item) => (
          <input
            type="hidden"
            key={item.value}
            name={name}
            value={item.value}
            form={form}
            disabled={disabled}
          />
        ))}
    </div>
  )
}
