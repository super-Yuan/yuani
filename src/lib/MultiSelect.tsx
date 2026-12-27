import { reducedMotion } from './motion.ts'
import {
  useCallback,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type RefObject,
} from 'react'
import { Check, ChevronDown, LoaderCircle, Search, X } from 'lucide-react'
import type { AutoCompleteOption } from './AutoComplete.tsx'
import { anchorPopover } from './popover.ts'

export type MultiSelectOption = AutoCompleteOption
export type MultiSelectProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'ref'
  | 'id'
  | 'form'
  | 'name'
  | 'placeholder'
  | 'disabled'
  | 'required'
  | 'style'
  | 'className'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  options: readonly (string | MultiSelectOption)[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  maxCount?: number
  searchable?: boolean
  clearable?: boolean
  virtual?: boolean
}

// The same listbox supports token selection and caret-based mention suggestions.
export function choices(options: MultiSelectProps['options'], query = '') {
  const needle = query.trim().toLowerCase()
  const rows = new Map<string, MultiSelectOption>()
  for (const item of options) {
    const option = typeof item === 'string' ? { value: item } : item
    if (
      !rows.has(option.value) &&
      (!needle ||
        [option.label, option.value, option.description].some((s) => s?.toLowerCase().includes(needle)))
    )
      rows.set(option.value, option)
  }
  return [...rows.values()]
}

export function stepChoice(rows: MultiSelectOption[], current: MultiSelectOption | undefined, key: string) {
  const enabled = rows.filter((o) => !o.disabled)
  const step = key === 'ArrowUp' ? -1 : 1
  const at = current ? enabled.indexOf(current) : step > 0 ? -1 : 0
  return enabled[(at + step + enabled.length) % enabled.length]?.value
}

type ListProps = {
  id: string
  open: boolean
  trigger: RefObject<HTMLElement | null>
  rows: MultiSelectOption[]
  active?: MultiSelectOption
  selected?: Set<string>
  selectedValue?: string
  loading?: boolean
  loadingText?: string
  emptyText?: string
  virtual?: boolean
  point: (value: string) => void
  choose: (item: MultiSelectOption) => void
  close: () => void
}

export function ChoiceList({
  id,
  open,
  trigger,
  rows,
  active,
  selected,
  selectedValue,
  loading,
  loadingText = '正在查找…',
  virtual,
  emptyText = '没有匹配的选项',
  point,
  choose,
  close,
}: ListProps) {
  const popup = useRef<HTMLSpanElement>(null)
  const [start, setStart] = useState(0)
  // The popover is at most 308px high. Keep a few rows above and below it
  // and preserve the active descendant during a keyboard jump or wheel scroll.
  const rowHeight = useMemo(() => (virtual && rows.some((row) => row.description) ? 60 : 42), [virtual, rows])
  const count = Math.ceil(308 / rowHeight) + 6
  const windowed = virtual && rows.length > count
  const first = windowed ? Math.min(start, rows.length - count) : 0
  const visible = windowed ? (open ? rows.slice(first, first + count) : []) : rows
  const pinned = windowed && open && active ? rows.indexOf(active) : -1
  const single = selectedValue !== undefined
  useLayoutEffect(() => {
    const panel = popup.current!
    if (!open) {
      if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover()
      return
    }
    panel.style.removeProperty('max-height')
    return anchorPopover(trigger.current!, panel, close)
  }, [open, trigger, close, rows, loading, emptyText, windowed])

  useLayoutEffect(() => {
    const panel = popup.current!
    const row = panel.querySelector<HTMLElement>('[data-active]')
    if (!open || !row) {
      panel.style.setProperty('--yuani-option-height', '0px')
      panel.removeAttribute('data-tracking')
      delete panel.dataset.row
      if (open) panel.scrollTop = 0
      return
    }
    const top = row.offsetTop,
      height = row.offsetHeight
    panel.toggleAttribute('data-tracking', Math.abs(top - Number(panel.dataset.row)) < height * 3)
    panel.dataset.row = String(top)
    panel.style.setProperty('--yuani-option-y', top + 'px')
    panel.style.setProperty('--yuani-option-height', height + 'px')
    if (top < panel.scrollTop) panel.scrollTop = top - 5
    else if (top + height > panel.scrollTop + panel.clientHeight)
      panel.scrollTop = top + height - panel.clientHeight + 5
  }, [open, active, rows, windowed])

  function option(item: MultiSelectOption, index: number) {
    const checked = selected
      ? selected.has(item.value)
      : single
        ? selectedValue === item.value
        : active === item
    return (
      <span
        key={item.value}
        id={id + '-' + index}
        role="option"
        className="yuani-select-option"
        style={windowed ? { top: 5 + index * rowHeight, height: rowHeight } : undefined}
        aria-label={item.label ?? item.value}
        aria-disabled={item.disabled || undefined}
        aria-selected={checked}
        aria-setsize={windowed ? rows.length : undefined}
        aria-posinset={windowed ? index + 1 : undefined}
        data-active={active === item || undefined}
        onPointerMove={(e) => {
          if (!item.disabled && e.pointerType !== 'touch') point(item.value)
        }}
        onClick={() => {
          if (open && !item.disabled) choose(item)
        }}
      >
        {item.icon && (
          <span className="yuani-choice-icon" aria-hidden>
            {item.icon}
          </span>
        )}
        <span>
          {item.label ?? item.value}
          {item.description && <small>{item.description}</small>}
        </span>
        {selected && (
          <span className="yuani-choice-tick" aria-hidden>
            {checked && <Check className="yuani-select-check" size={14} strokeWidth={3} />}
          </span>
        )}
        {single && checked && <Check className="yuani-select-check" size={16} aria-hidden />}
      </span>
    )
  }

  return (
    <span
      id={id}
      ref={popup}
      role="listbox"
      aria-label={selected ? '多选选项' : single ? '搜索结果' : '提及建议'}
      aria-busy={loading}
      aria-multiselectable={selected ? true : undefined}
      className="yuani-select-popup yuani-complete-panel yuani-choice-panel"
      popover="manual"
      inert={!open}
      data-open={open || undefined}
      data-virtual={windowed || undefined}
      onScroll={
        windowed
          ? (e) => setStart(Math.max(0, Math.floor(e.currentTarget.scrollTop / rowHeight) - 3))
          : undefined
      }
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      {windowed && <span aria-hidden style={{ display: 'block', height: rows.length * rowHeight }} />}
      {visible.map((item, i) => option(item, first + i))}
      {active && pinned >= 0 && (pinned < first || pinned >= first + count) && option(active, pinned)}
      {!rows.length && (
        <span className="yuani-suggest-status" role="status">
          {loading ? <LoaderCircle size={16} aria-hidden /> : <Search size={16} aria-hidden />}
          {loading ? loadingText : emptyText}
        </span>
      )}
    </span>
  )
}

export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  maxCount,
  searchable = true,
  clearable = true,
  virtual,
  ref,
  name,
  form,
  disabled,
  required,
  placeholder = '请选择',
  style,
  className,
  'aria-describedby': description,
  ...props
}: MultiSelectProps) {
  const uid = useId()
  const trigger = useRef<HTMLSpanElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [query, search] = useState('')
  const [highlight, point] = useState<string>()
  const [visible, show] = useState(false)
  const [composing, compose] = useState(false)
  const open = visible && !disabled && !composing
  const limit =
    maxCount !== undefined && Number.isFinite(maxCount) ? Math.max(0, Math.floor(maxCount)) : Infinity
  const selected = useMemo(() => {
    const map = new Map(choices(options).map((o) => [o.value, o]))
    return [...new Set(value ?? local)].map((v) => map.get(v)).filter((o) => o !== undefined)
  }, [value, local, options])
  const keys = useMemo(() => new Set(selected.map((o) => o.value)), [selected])
  const fixed = selected.filter((o) => o.disabled)
  const reached = selected.length >= limit
  const rows = useMemo(
    () =>
      choices(options, searchable ? query : '').map((o) =>
        reached && !keys.has(o.value) ? { ...o, disabled: true } : o,
      ),
    [options, query, searchable, reached, keys],
  )
  const active = rows.find((o) => !o.disabled && o.value === highlight)
  const close = useCallback(() => {
    show(false)
    search('')
    point(undefined)
  }, [])
  useImperativeHandle(ref, () => input.current!, [])

  useLayoutEffect(() => {
    const parent = input.current!.form
    function reset() {
      setLocal(defaultValue)
      close()
      compose(false)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [form, defaultValue, close])
  useLayoutEffect(() => {
    if (disabled || !searchable) {
      close()
      compose(false)
    }
  }, [disabled, searchable, close])

  const positions = useRef<Map<Element, DOMRect>>(new Map())
  function commit(next: string[]) {
    if (!reducedMotion(trigger.current)) {
      positions.current = new Map(
        Array.from(trigger.current!.querySelectorAll('.yuani-multi-token'), (node) => [
          node,
          node.getBoundingClientRect(),
        ]),
      )
    }
    if (value === undefined) setLocal(next)
    onChange?.(next)
    search('')
    point(undefined)
  }
  useLayoutEffect(() => {
    positions.current.forEach((from, node) => {
      if (!node.isConnected) return
      const to = node.getBoundingClientRect()
      if (from.x !== to.x || from.y !== to.y)
        node.animate?.(
          [{ translate: from.x - to.x + 'px ' + (from.y - to.y) + 'px' }, { translate: '0 0' }],
          { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' },
        )
    })
    positions.current.clear()
  }, [selected])
  function toggle(o: MultiSelectOption) {
    if (o.disabled || disabled || (reached && !keys.has(o.value))) return
    const next = new Set(keys)
    if (!next.delete(o.value)) next.add(o.value)
    commit([...next])
  }
  function move(e: KeyboardEvent<HTMLInputElement>) {
    if (
      disabled ||
      composing ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey
    )
      return
    if (open && e.key === 'Escape') close()
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      show(true)
      point(stepChoice(rows, open ? active : undefined, e.key))
    } else if (e.key === 'Enter' || (!searchable && e.key === ' ')) {
      if (!open) show(true)
      else {
        const target = active ?? rows.find((o) => !o.disabled)
        if (target) {
          toggle(target)
          if (!query) point(target.value)
        }
      }
    } else if (e.key === 'Backspace' && !query) {
      const last = selected.filter((o) => !o.disabled).at(-1)
      if (last) toggle(last)
    } else return
    e.preventDefault()
    e.stopPropagation()
  }
  function refocus() {
    input.current?.focus({ preventScroll: true })
    show(open)
  }
  const summary = selected.map((o) => o.label ?? o.value).join('、')
  return (
    <span className={['yuani-select', 'yuani-multi', className].filter(Boolean).join(' ')} style={style}>
      <span
        ref={trigger}
        className="yuani-input yuani-multi-field"
        data-open={open || undefined}
        data-disabled={disabled || undefined}
        data-search={searchable || undefined}
        onClick={(e) => {
          if (disabled || (e.target as Element).closest('button')) return
          input.current?.focus({ preventScroll: true })
          if (open && (!searchable || (e.target as Element).closest('.yuani-multi-arrow'))) close()
          else show(true)
        }}
      >
        <span className="yuani-multi-values">
          {selected.map((o) => (
            <span key={o.value} data-fixed={o.disabled || undefined} className="yuani-multi-token">
              <span>{o.label ?? o.value}</span>
              {!o.disabled && (
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={'移除 ' + (o.label ?? o.value)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    refocus()
                    toggle(o)
                  }}
                >
                  <X size={13} aria-hidden />
                </button>
              )}
            </span>
          ))}
          <input
            {...props}
            type="text"
            ref={input}
            size={1}
            form={form}
            value={searchable ? query : ''}
            readOnly={!searchable}
            disabled={disabled}
            required={required && searchable && !selected.length}
            aria-required={required}
            placeholder={selected.length ? '' : placeholder}
            autoComplete="off"
            role="combobox"
            aria-autocomplete={searchable ? 'list' : 'none'}
            aria-expanded={open}
            aria-controls={uid}
            aria-activedescendant={open && active ? uid + '-' + rows.indexOf(active) : undefined}
            aria-describedby={[description, uid + '-summary'].filter(Boolean).join(' ')}
            onBlur={close}
            onKeyDown={move}
            onCompositionStart={() => compose(true)}
            onCompositionEnd={() => compose(false)}
            onChange={(e) => {
              search(e.currentTarget.value)
              show(true)
              point(undefined)
            }}
          />
        </span>
        {clearable && selected.length > fixed.length && !disabled && (
          <button
            type="button"
            aria-label="清空选择"
            className="yuani-multi-clear"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              refocus()
              commit(fixed.map((o) => o.value))
            }}
          >
            <X size={14} aria-hidden />
          </button>
        )}
        <span className="yuani-multi-arrow" aria-hidden>
          <ChevronDown size={16} />
        </span>
      </span>
      <span className="yuani-multi-summary" id={uid + '-summary'} role="status" aria-atomic="true">
        {summary ? '已选择' + summary : '尚未选择'}
        {reached ? '，已达上限' : ''}
      </span>
      {name &&
        selected.map((o) => (
          <input key={o.value} type="hidden" form={form} name={name} disabled={disabled} value={o.value} />
        ))}
      <ChoiceList
        id={uid}
        open={open}
        trigger={trigger}
        rows={rows}
        virtual={virtual}
        selected={keys}
        active={active}
        point={point}
        choose={toggle}
        close={close}
      />
    </span>
  )
}
