import {
  useCallback,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { ChevronDown, X } from 'lucide-react'
import {
  ChoiceList,
  choices,
  stepChoice,
  type MultiSelectOption,
  type MultiSelectProps,
} from './MultiSelect.tsx'

type Options = MultiSelectProps['options']
const empty: Options = []
export type SearchSelectProps = Omit<
  MultiSelectProps,
  'options' | 'value' | 'defaultValue' | 'onChange' | 'searchable' | 'maxCount'
> & {
  options?: Options
  loadOptions?: (query: string, signal: AbortSignal) => Promise<Options>
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}

// A query filters the popup. Only choosing an option changes the submitted value.
export function SearchSelect({
  options = empty,
  loadOptions,
  value,
  defaultValue = '',
  onChange,
  clearable = true,
  virtual,
  name,
  ref,
  form,
  disabled,
  required,
  className,
  style,
  placeholder = '搜索并选择',
  ...props
}: SearchSelectProps) {
  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLSpanElement>(null)
  const [local, save] = useState(defaultValue)
  const [last, remember] = useState<MultiSelectOption>()
  const [query, search] = useState<string>()
  const [highlight, point] = useState<string>()
  const [composing, compose] = useState(false)
  const [result, receive] = useState<{ query: string; rows: MultiSelectOption[]; failed?: boolean }>()
  const current = value ?? local
  const open = query !== undefined && !disabled && !composing
  const loading = !!loadOptions && open && result?.query !== query
  const all = useMemo(() => choices(options), [options])
  const rows = useMemo(() => {
    if (loadOptions) return result?.query === query && result ? result.rows : []
    return query ? choices(all, query) : all
  }, [all, query, result, loadOptions])
  const selected = all.find((o) => o.value === current) ?? (last?.value === current ? last : undefined)
  const label = selected?.label ?? current
  const active = rows.find((o) => !o.disabled && o.value === highlight)
  const close = useCallback(() => {
    search(undefined)
    point(undefined)
    receive(undefined)
    compose(false)
  }, [])
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      save(defaultValue)
      close()
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue, close])
  useLayoutEffect(() => {
    if (disabled) close()
    input.current!.setCustomValidity(required && !current ? '请选择一项' : '')
  }, [disabled, required, current, close])

  useLayoutEffect(() => {
    if (!loadOptions || !open) return
    const request = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const matches = await loadOptions(query, request.signal)
        if (!request.signal.aborted) receive({ query, rows: choices(matches) })
      } catch {
        if (!request.signal.aborted) receive({ query, rows: [], failed: true })
      }
    }, 160)
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [open, loadOptions, query])

  function choose(option?: MultiSelectOption) {
    if (disabled || option?.disabled) return
    const next = option?.value ?? ''
    input.current?.focus({ preventScroll: true })
    close()
    remember(option)
    if (value === undefined) save(next)
    if (current !== next) onChange?.(next)
  }
  function reveal() {
    if (disabled || query !== undefined) return
    search('')
    point(current)
  }
  function navigate(e: KeyboardEvent<HTMLInputElement>) {
    if (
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
    else if (open && e.key === 'Enter') {
      const option = active ?? rows.find((o) => !o.disabled)
      if (option) choose(option)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      reveal()
      point(stepChoice(rows, active, e.key))
    } else if (open && !query && (e.key === 'Home' || e.key === 'End')) {
      point(stepChoice(rows, undefined, e.key === 'Home' ? 'ArrowDown' : 'ArrowUp'))
    } else if (e.key === 'Backspace' && !query && current && clearable) choose()
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span className={['yuani-select', 'yuani-multi', className].filter(Boolean).join(' ')} style={style}>
      <span
        ref={trigger}
        className="yuani-input yuani-multi-field"
        data-open={open || undefined}
        data-disabled={disabled || undefined}
        data-search=""
        onClick={(e) => {
          if (disabled || (e.target as Element).closest('button')) return
          input.current?.focus({ preventScroll: true })
          if (open && (e.target as Element).closest('.yuani-multi-arrow')) close()
          else reveal()
        }}
      >
        <span className="yuani-multi-values">
          <input
            {...props}
            type="text"
            ref={input}
            form={form}
            value={query ?? label}
            placeholder={label || placeholder}
            disabled={disabled}
            required={required && !current}
            aria-required={required}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={uid}
            aria-activedescendant={open && active ? uid + '-' + rows.indexOf(active) : undefined}
            onFocus={reveal}
            onBlur={close}
            onKeyDown={navigate}
            onCompositionStart={() => compose(true)}
            onCompositionEnd={() => compose(false)}
            onChange={(e) => {
              search(e.currentTarget.value)
              point(undefined)
            }}
          />
        </span>
        {clearable && current && !disabled && (
          <button
            type="button"
            aria-label="清空选择"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose()}
          >
            <X size={14} aria-hidden />
          </button>
        )}
        <span className="yuani-multi-arrow" aria-hidden>
          <ChevronDown size={16} />
        </span>
      </span>
      {name && <input type="hidden" form={form} name={name} disabled={disabled} value={current} />}
      <ChoiceList
        id={uid}
        open={open}
        trigger={trigger}
        rows={rows}
        active={active}
        selectedValue={current}
        virtual={virtual}
        loading={loading}
        emptyText={result?.failed ? '加载失败，请重新搜索' : undefined}
        point={point}
        choose={choose}
        close={close}
      />
    </span>
  )
}
