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
import { ChevronDown, Plus, RotateCw, X } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'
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
  debounce?: number
  minQueryLength?: number
  allowCreate?: boolean
  onCreate?: (option: MultiSelectOption) => void
  onLoadError?: (error: unknown, query: string) => void
  loadingText?: string
  emptyText?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}

// A query filters the popup. Only choosing an option changes the submitted value.
export function SearchSelect({
  options = empty,
  loadOptions,
  debounce = 160,
  minQueryLength = 0,
  allowCreate = false,
  onCreate,
  onLoadError,
  loadingText,
  emptyText,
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
  placeholder,
  ...props
}: SearchSelectProps) {
  const uid = useId()
  const { t } = useYuaniLocale()
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLSpanElement>(null)
  const [local, save] = useState(defaultValue)
  const [last, remember] = useState<MultiSelectOption>()
  const [query, search] = useState<string>()
  const [highlight, point] = useState<string>()
  const [composing, compose] = useState(false)
  const [created, add] = useState<MultiSelectOption[]>([])
  const [attempt, retry] = useState(0)
  const [result, receive] = useState<{ query: string; rows: MultiSelectOption[]; failed?: boolean }>()
  const errorHandler = useRef(onLoadError)
  useLayoutEffect(() => { errorHandler.current = onLoadError }, [onLoadError])
  const current = value ?? local
  const open = query !== undefined && !disabled && !composing
  const term = query?.trim() ?? ''
  const threshold = Number.isFinite(minQueryLength) ? Math.max(0, Math.floor(minQueryLength)) : 0
  const short = !!loadOptions && term.length < threshold
  const loading = !!loadOptions && open && !short && result?.query !== query
  const failed = !!loadOptions && !!result?.failed && result.query === query
  const all = useMemo(() => choices([...options, ...created]), [options, created])
  const action = useMemo<MultiSelectOption>(() => failed
    ? { value: '', label: t('加载失败，重试'), icon: <RotateCw size={15} /> }
    : { value: term, label: t('创建「{value}」', { value: term }), icon: <Plus size={15} /> },
  [failed, term, t])
  const rows = useMemo(() => {
    if (short || loading) return []
    if (failed) return [action]
    const matches = loadOptions
      ? choices([...(result?.rows ?? []), ...choices(created, term)])
      : term ? choices(all, term) : all
    if (!allowCreate || !term) return matches
    const key = term.toLowerCase()
    const same = (o: MultiSelectOption) => [o.label, o.value].some((s) => s?.trim().toLowerCase() === key)
    if (matches.some(same)) return matches
    const existing = all.find(same)
    return [...matches, existing ?? action]
  }, [all, term, result, loadOptions, short, loading, failed, action, created, allowCreate])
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
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !input.current) return
        if (value === undefined) save(defaultValue)
        close()
        const next = value ?? defaultValue
        input.current.value = all.find((o) => o.value === next)?.label ?? (next === current ? label : next)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue, close, value, all, current, label])
  useLayoutEffect(() => {
    if (disabled) close()
    input.current!.setCustomValidity(required && !current ? t('请选择一项') : '')
  }, [disabled, required, current, close, t])

  useLayoutEffect(() => {
    if (!loadOptions || !open || short) return
    const request = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const matches = await loadOptions(query, request.signal)
        if (!request.signal.aborted) receive({ query, rows: choices(matches) })
      } catch (error) {
        if (!request.signal.aborted) {
          receive({ query, rows: [], failed: true })
          errorHandler.current?.(error, query)
        }
      }
    }, Number.isFinite(debounce) ? Math.max(0, debounce) : 160)
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [open, loadOptions, query, short, attempt, debounce])

  function choose(option?: MultiSelectOption) {
    if (disabled || option?.disabled) return
    if (option === action) {
      if (failed) {
        receive(undefined)
        point(undefined)
        retry((n) => n + 1)
        return
      }
      option = { value: term, label: term }
      const item = option
      add((items) => [item, ...items])
      onCreate?.(item)
    }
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
    } else if (open && (e.key === 'PageUp' || e.key === 'PageDown')) {
      const enabled = rows.filter((o) => !o.disabled)
      const at = active ? enabled.indexOf(active) : 0
      const step = rows.some((o) => o.description) ? 5 : 7
      point(enabled[Math.min(enabled.length - 1, Math.max(0, at + (e.key === 'PageUp' ? -step : step)))]?.value)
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
            placeholder={label || (placeholder ?? t('搜索并选择'))}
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
              receive(undefined)
              search(e.currentTarget.value)
              point(undefined)
            }}
          />
        </span>
        {clearable && current && !disabled && (
          <button
            type="button"
            aria-label={t('清空选择')}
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
        selectedValue={failed ? undefined : current}
        virtual={virtual}
        loading={loading}
        loadingText={loadingText ?? t('正在查找…')}
        emptyText={short ? t('请至少输入 {count} 个字符', { count: threshold }) : emptyText ?? t('没有匹配的选项')}
        point={point}
        choose={choose}
        close={close}
      />
    </span>
  )
}
