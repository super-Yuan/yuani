import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { ArrowRight, LoaderCircle, Search, X } from 'lucide-react'

export type SearchInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'onSearch' | 'size'
> & {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
  loading?: boolean
  clearable?: boolean
}

export function SearchInput({
  ref,
  value,
  defaultValue = '',
  onChange,
  onSearch,
  onClear,
  loading = false,
  clearable = true,
  onKeyDown,
  form,
  disabled,
  readOnly,
  className,
  style,
  placeholder = '输入关键词',
  ...props
}: SearchInputProps) {
  const [local, write] = useState(defaultValue)
  const input = useRef<HTMLInputElement>(null)
  const text = value ?? local
  const canClear = clearable && !disabled && !readOnly && !!text
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      write(defaultValue)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  function change(next: string) {
    if (value === undefined) write(next)
    onChange?.(next)
  }
  function clear() {
    input.current?.focus({ preventScroll: true })
    change('')
    onClear?.()
  }
  function search() {
    const node = input.current!
    if (!disabled && !loading && node.reportValidity()) onSearch?.(node.value)
  }
  function key(e: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape' && text) {
      e.preventDefault()
      if (canClear) {
        e.stopPropagation()
        clear()
      }
    }
    if (e.key === 'Enter' && (onSearch || loading)) {
      e.preventDefault()
      search()
    }
  }
  return (
    <span
      className={['yuani-search-input', className].filter(Boolean).join(' ')}
      style={style}
      data-clear={canClear || undefined}
    >
      <input
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        {...props}
        ref={input}
        form={form}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-busy={loading || undefined}
        value={text}
        className="yuani-input"
        onChange={(e) => change(e.currentTarget.value)}
        onKeyDown={key}
      />
      <Search className="yuani-search-symbol" size={16} aria-hidden />
      <span className="yuani-search-actions">
        {canClear && (
          <button
            type="button"
            className="yuani-search-clear"
            aria-label="清空搜索"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
          >
            <X size={15} aria-hidden />
          </button>
        )}
        <button
          type={onSearch ? 'button' : 'submit'}
          form={form}
          className="yuani-search-submit"
          aria-label={loading ? '搜索中' : '搜索'}
          disabled={disabled || loading}
          onClick={onSearch ? search : undefined}
        >
          {loading ? <LoaderCircle size={16} aria-hidden /> : <ArrowRight size={16} aria-hidden />}
        </button>
      </span>
    </span>
  )
}
