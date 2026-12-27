import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, LoaderCircle, Search } from 'lucide-react'
import { anchorPopover } from './popover.ts'

export type AutoCompleteOption = {
  value: string
  label?: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
}
export type AutoCompleteProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'ref'
  | 'id'
  | 'name'
  | 'form'
  | 'required'
  | 'placeholder'
  | 'disabled'
  | 'readOnly'
  | 'autoFocus'
  | 'maxLength'
  | 'inputMode'
  | 'className'
  | 'style'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  options: readonly (string | AutoCompleteOption)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSelect?: (value: string) => void
  filter?: boolean
  loading?: boolean
  emptyText?: string
}

function emphasis(label: string, query: string) {
  const index = query ? label.toLowerCase().indexOf(query) : -1
  if (index < 0) return label
  return (
    <>
      {label.slice(0, index)}
      <mark>{label.slice(index, index + query.length)}</mark>
      {label.slice(index + query.length)}
    </>
  )
}

export function AutoComplete({
  options,
  value,
  defaultValue = '',
  onChange,
  onSelect,
  filter = true,
  loading = false,
  emptyText = '没有匹配的建议',
  ref,
  className,
  style,
  form,
  disabled,
  readOnly,
  ...props
}: AutoCompleteProps) {
  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLSpanElement>(null)
  const [local, update] = useState(defaultValue)
  const [visible, show] = useState(false)
  const [composing, compose] = useState(false)
  const [highlight, point] = useState<string>()
  const text = value ?? local
  const query = text.trim().toLowerCase()
  const suggestions: AutoCompleteOption[] = loading
    ? []
    : options
        .map<AutoCompleteOption>((option) => (typeof option === 'string' ? { value: option } : option))
        .filter(
          (option) =>
            !filter ||
            !query ||
            [option.label, option.value, option.description].some((s) => s?.toLowerCase().includes(query)),
        )
  const available = suggestions.filter((o) => !o.disabled)
  const active = available.find((o) => o.value === highlight)
  const open = visible && !disabled && !readOnly && !composing
  useImperativeHandle(ref, () => input.current!, [])

  useLayoutEffect(() => {
    const parent = input.current!.form
    function reset() {
      update(defaultValue)
      show(false)
      point(undefined)
      compose(false)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  useLayoutEffect(() => {
    const panel = popup.current!
    if (!open) {
      if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover()
      if (disabled || readOnly) show(false)
      return
    }
    panel.style.removeProperty('max-height')
    return anchorPopover(input.current!, panel, () => show(false))
  }, [open, text, loading, filter, options, disabled, readOnly])

  useLayoutEffect(() => {
    const panel = popup.current!
    const row = panel.querySelector<HTMLElement>('[data-active]')
    if (!row || !open) {
      if (open) panel.scrollTop = 0
      panel.style.setProperty('--yuani-option-height', '0px')
      panel.removeAttribute('data-tracking')
      delete panel.dataset.row
      return
    }
    const top = row.offsetTop
    const bottom = top + row.offsetHeight
    panel.toggleAttribute('data-tracking', Math.abs(Number(panel.dataset.row) - top) < row.offsetHeight * 3)
    panel.dataset.row = String(top)
    panel.style.setProperty('--yuani-option-y', top + 'px')
    panel.style.setProperty('--yuani-option-height', row.offsetHeight + 'px')
    if (top < panel.scrollTop) panel.scrollTop = top - 5
    else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight + 5
  }, [open, active, query])

  function reveal() {
    if (disabled || readOnly || open) return
    point(undefined)
    show(true)
  }
  function change(next: string) {
    if (value === undefined) update(next)
    if (text !== next) onChange?.(next)
  }
  function choose(option: AutoCompleteOption) {
    if (!open || option.disabled) return
    input.current?.focus({ preventScroll: true })
    show(false)
    change(option.value)
    onSelect?.(option.value)
  }
  function move(e: KeyboardEvent<HTMLInputElement>) {
    if (
      disabled ||
      readOnly ||
      e.nativeEvent.isComposing ||
      composing ||
      e.keyCode === 229 ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.shiftKey
    )
      return
    if (e.key === 'Tab') {
      show(false)
      return
    }
    if (e.key === 'Escape' && open) show(false)
    else if (e.key === 'Enter' && open && active) choose(active)
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      show(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      const current = open && active ? available.indexOf(active) : step > 0 ? -1 : 0
      const count = available.length
      point(count ? available[(current + step + count) % count].value : undefined)
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span className={['yuani-select', 'yuani-complete', className].filter(Boolean).join(' ')} style={style}>
      <input
        {...props}
        form={form}
        ref={input}
        className="yuani-input"
        type="text"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={uid}
        aria-activedescendant={open && active ? uid + '-' + suggestions.indexOf(active) : undefined}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        onFocus={reveal}
        onClick={reveal}
        onBlur={() => show(false)}
        onCompositionStart={() => {
          point(undefined)
          compose(true)
        }}
        onCompositionEnd={() => compose(false)}
        onChange={(e) => {
          change(e.currentTarget.value)
          point(undefined)
          show(true)
        }}
        onKeyDown={move}
      />
      <span
        ref={popup}
        id={uid}
        role="listbox"
        aria-label="输入建议"
        aria-busy={loading}
        popover="manual"
        inert={!open}
        data-open={open || undefined}
        className="yuani-select-popup yuani-complete-panel"
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => e.preventDefault()}
      >
        {suggestions.map((option, index) => (
          <span
            role="option"
            id={uid + '-' + index}
            key={option.value}
            className="yuani-select-option"
            aria-label={option.label ?? option.value}
            aria-selected={option.value === text}
            aria-disabled={option.disabled || undefined}
            data-active={option === active || undefined}
            onPointerMove={(e) => {
              if (!option.disabled && e.pointerType !== 'touch') point(option.value)
            }}
            onClick={() => choose(option)}
          >
            {option.icon}
            <span>
              {emphasis(option.label ?? option.value, query)}
              {option.description && <small>{emphasis(option.description, query)}</small>}
            </span>
            {option.value === text && <Check className="yuani-select-check" size={16} aria-hidden />}
          </span>
        ))}
        {!suggestions.length && (
          <span className="yuani-suggest-status" role="status">
            {loading ? <LoaderCircle size={16} aria-hidden /> : <Search size={16} aria-hidden />}
            {loading ? '正在查找…' : emptyText}
          </span>
        )}
      </span>
    </span>
  )
}
