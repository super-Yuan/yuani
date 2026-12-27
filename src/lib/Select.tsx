import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Cascader, type CascaderProps } from './Cascader.tsx'
import { MultiSelect, type MultiSelectProps } from './MultiSelect.tsx'
import { SearchSelect, type SearchSelectProps } from './SearchSelect.tsx'
import { TreeSelect, type TreeSelectProps } from './TreeSelect.tsx'
import { RecordSelect, type RecordSelectProps } from './RecordSelect.tsx'
import { anchorPopover } from './popover.ts'

type Props = ComponentPropsWithRef<'select'> & {
  leading?: ReactNode
  optionIcon?: (value: string) => ReactNode
}
export type SelectProps =
  | RecordSelectProps
  | ({ mode?: 'single' } & Props)
  | ({ mode: 'multiple' } & MultiSelectProps)
  | ({ mode: 'tree' } & TreeSelectProps)
  | ({ mode: 'cascader' } & CascaderProps)
  | ({ mode: 'search' } & SearchSelectProps)

type Choice = {
  value: string
  label: string
  disabled: boolean
  hidden: boolean
  group?: string
}

function readChoices(children: ReactNode) {
  const options: Choice[] = []
  function visit(nodes: ReactNode, group?: string, disabled = false, hidden = false) {
    Children.forEach(nodes, (node) => {
      if (!isValidElement<ComponentPropsWithRef<'option'>>(node)) return
      const p = node.props
      if (node.type === Fragment) visit(p.children, group, disabled, hidden)
      if (node.type === 'optgroup') visit(p.children, p.label, disabled || !!p.disabled, hidden || !!p.hidden)
      if (node.type !== 'option') return
      const text = Children.toArray(p.children).join('').trim().replace(/\s+/g, ' ')
      options.push({
        value: String(p.value ?? text),
        label: p.label ?? text,
        group,
        disabled: disabled || !!p.disabled,
        hidden: hidden || !!p.hidden,
      })
    })
  }
  visit(children)
  return options
}

export function Select(input: SelectProps) {
  if (input.mode === 'table' || input.mode === 'dialog') return <RecordSelect {...input} />
  if (input.mode === 'multiple') {
    const { mode: _, ...props } = input
    return <MultiSelect {...props} />
  }
  if (input.mode === 'tree') {
    const { mode: _, ...props } = input
    return <TreeSelect {...props} />
  }
  if (input.mode === 'cascader') {
    const { mode: _, ...props } = input
    return <Cascader {...props} />
  }
  if (input.mode === 'search') {
    const { mode: _, ...props } = input
    return <SearchSelect {...props} />
  }
  const { mode: _, leading, optionIcon, ...props } = input
  if (props.multiple || (props.size ?? 0) > 1)
    return <select {...props} className={['yuani-list', props.className].filter(Boolean).join(' ')} />
  return <SingleSelect {...props} leading={leading} optionIcon={optionIcon} />
}

export function SingleSelect({
  children,
  id,
  value,
  defaultValue,
  onChange,
  onInvalid,
  required,
  disabled,
  form,
  ref,
  leading,
  optionIcon,
  className,
  style,
  autoFocus,
  tabIndex,
  hidden,
  title,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...props
}: Props) {
  const uid = useId()
  const triggerId = id ?? uid
  const listId = uid + '-list'
  const button = useRef<HTMLButtonElement>(null)
  const proxy = useRef<HTMLSelectElement>(null)
  const menu = useRef<HTMLSpanElement>(null)
  const lastTop = useRef(Number.NaN)
  useImperativeHandle(ref, () => proxy.current!, [])
  const choices = useMemo(() => readChoices(children), [children])
  const [local, setLocal] = useState(defaultValue)
  const [active, setActive] = useState(-1)
  const [invalid, setInvalid] = useState(false)
  const typeahead = useRef({ time: 0, text: '' })
  const selectedValue = value ?? local
  const match = selectedValue == null ? -1 : choices.findIndex((o) => o.value === String(selectedValue))
  const selected = match >= 0 ? match : choices.findIndex((o) => !o.disabled)
  const choice = choices[selected]
  const enabled = choices.flatMap((o, i) => (o.disabled || o.hidden ? [] : [i]))
  const first = enabled[0] ?? -1
  const start = enabled.includes(selected) ? selected : first
  const open = active >= 0 && !disabled && !hidden && first >= 0
  const current = enabled.includes(active) ? active : start

  useLayoutEffect(() => {
    const select = proxy.current!
    const parent = select.form
    function reset() {
      setActive(-1)
      setInvalid(false)
      setLocal(defaultValue)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [form, defaultValue])

  useLayoutEffect(() => {
    const list = menu.current!
    const trigger = button.current!
    if (!open) {
      if (typeof list.hidePopover === 'function' && list.matches(':popover-open')) list.hidePopover()
      list.removeAttribute('data-tracking')
      lastTop.current = Number.NaN
      setActive(-1)
      return
    }
    return anchorPopover(trigger, list, () => setActive(-1))
  }, [open, choices])

  useLayoutEffect(() => {
    if (!open) return
    const list = menu.current!
    const item = list.querySelector<HTMLElement>('[data-active]')
    if (!item) return
    const top = item.offsetTop - 5
    const bottom = item.offsetTop + item.offsetHeight + 5
    // Avoid sweeping across a long list on first open or a page jump.
    list.toggleAttribute('data-tracking', Math.abs(lastTop.current - item.offsetTop) <= 96)
    lastTop.current = item.offsetTop
    list.style.setProperty('--yuani-option-y', item.offsetTop + 'px')
    list.style.setProperty('--yuani-option-height', item.offsetHeight + 'px')
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
  }, [open, current, choices])

  function choose(index: number) {
    if (!enabled.includes(index)) return
    setActive(-1)
    button.current?.focus({ preventScroll: true })
    const select = proxy.current!
    if (select.selectedIndex === index) return
    select.selectedIndex = index
    select.dispatchEvent(new Event('input', { bubbles: true }))
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }

  function keyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.nativeEvent.isComposing || e.metaKey || e.ctrlKey || first < 0) return
    const index = enabled.indexOf(current)
    const last = enabled.length - 1
    switch (e.key) {
      case 'Tab':
        setActive(-1)
        return
      case 'Escape':
        if (!open) return
        setActive(-1)
        break
      case 'Enter':
      case ' ':
        if (open) choose(current)
        else setActive(start)
        break
      case 'Home':
        setActive(first)
        break
      case 'End':
        setActive(enabled[last])
        break
      case 'ArrowUp':
      case 'ArrowDown':
      case 'PageUp':
      case 'PageDown': {
        const step = (e.key.endsWith('Down') ? 1 : -1) * (e.key.startsWith('Page') ? 6 : 1)
        setActive(open ? enabled[Math.max(0, Math.min(last, index + step))] : start)
        break
      }
      default: {
        if (e.key.length !== 1 || e.altKey) return
        const now = Date.now()
        const prev = typeahead.current
        const key = e.key.toLowerCase()
        const text = now - prev.time > 600 || prev.text === key ? key : prev.text + key
        typeahead.current = { time: now, text }
        const order = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)]
        const found = order.find((i) => choices[i].label.toLowerCase().startsWith(text))
        if (found !== undefined) {
          if (open) setActive(found)
          else choose(found)
        }
      }
    }
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span className={['yuani-select', className].filter(Boolean).join(' ')} style={style} hidden={hidden}>
      <button
        type="button"
        role="combobox"
        id={triggerId}
        ref={button}
        className="yuani-select-trigger"
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        title={title}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={open ? listId + '-' + current : undefined}
        aria-required={required}
        aria-invalid={invalid || props['aria-invalid']}
        autoFocus={autoFocus}
        tabIndex={tabIndex}
        disabled={disabled}
        onKeyDown={keyDown}
        onBlur={(e) => {
          if (!menu.current?.contains(e.relatedTarget)) setActive(-1)
        }}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true })
          setActive(open ? -1 : start)
        }}
      >
        {leading ?? (choice && optionIcon?.(choice.value))}
        <span key={choice?.value} className="yuani-select-value">
          {choice?.label}
        </span>
        <ChevronDown size={16} aria-hidden className="yuani-select-arrow" />
      </button>
      <select
        {...props}
        hidden
        aria-hidden="true"
        tabIndex={-1}
        ref={proxy}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        required={required}
        form={form}
        onInvalid={(e) => {
          onInvalid?.(e)
          if (!e.defaultPrevented) {
            e.preventDefault()
            setInvalid(true)
            button.current?.focus()
          }
        }}
        onChange={(e) => {
          setLocal(e.currentTarget.value)
          setInvalid(!e.currentTarget.validity.valid)
          onChange?.(e)
        }}
      >
        {children}
      </select>
      <span
        popover="manual"
        ref={menu}
        role="listbox"
        id={listId}
        aria-hidden={!open || undefined}
        inert={!open}
        aria-label={label}
        aria-labelledby={labelledBy ?? (label ? undefined : triggerId)}
        className="yuani-select-popup"
        data-open={open || undefined}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        {choices.map(
          (option, i) =>
            !option.hidden && (
              <Fragment key={i}>
                {option.group && option.group !== choices[i - 1]?.group && (
                  <span className="yuani-select-group" role="presentation">
                    {option.group}
                  </span>
                )}
                <span
                  id={listId + '-' + i}
                  role="option"
                  aria-selected={i === selected}
                  aria-disabled={option.disabled || undefined}
                  className="yuani-select-option"
                  data-active={i === current || undefined}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'touch' && !option.disabled) setActive(i)
                  }}
                  onClick={() => choose(i)}
                >
                  {optionIcon?.(option.value)}
                  <span>{option.label}</span>
                  {i === selected && (
                    <Check size={16} strokeWidth={2.4} className="yuani-select-check" aria-hidden />
                  )}
                </span>
              </Fragment>
            ),
        )}
      </span>
    </span>
  )
}
