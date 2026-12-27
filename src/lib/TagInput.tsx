import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { CircleX, Plus, X } from 'lucide-react'
import { useFlow } from './Layout.tsx'

export type TagInputProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'ref'
  | 'id'
  | 'name'
  | 'form'
  | 'disabled'
  | 'required'
  | 'placeholder'
  | 'maxLength'
  | 'autoFocus'
  | 'className'
  | 'style'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  maxCount?: number
  clearable?: boolean
}

const separators = /[,，;；、\r\n]/
const bound = (n?: number) => (n !== undefined && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : Infinity)

export function TagInput({
  value,
  defaultValue = [],
  onChange,
  maxCount,
  maxLength,
  clearable = true,
  disabled,
  required,
  placeholder = '输入标签后按回车',
  ref,
  name,
  form,
  className,
  style,
  'aria-describedby': description,
  ...props
}: TagInputProps) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const flow = useFlow<HTMLSpanElement>(true)
  const composing = useRef(false)
  const [local, setLocal] = useState(defaultValue)
  const [draft, type] = useState('')
  const [notice, notify] = useState('')
  const tags = [...new Set((value ?? local).map((tag) => tag.trim()).filter(Boolean))]
  const maximum = bound(maxCount)
  const length = bound(maxLength)
  useImperativeHandle(ref, () => field.current!, [])
  useLayoutEffect(() => {
    const owner = field.current?.form
    function reset() {
      composing.current = false
      setLocal(defaultValue)
      type('')
      notify('')
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])

  function commit(values: string[]) {
    if (value === undefined) setLocal(values)
    onChange?.(values)
  }
  function add(text: string) {
    const next = new Set(tags)
    const pending: string[] = []
    const problems = new Set<string>()
    for (const word of text.split(separators)) {
      const tag = word.trim()
      if (!tag) continue
      if (next.has(tag)) {
        problems.add('已跳过重复标签')
        continue
      }
      if ([...tag].length > length) {
        pending.push(tag)
        problems.add('每个标签最多 ' + length + ' 字')
        continue
      }
      if (next.size >= maximum) {
        pending.push(tag)
        problems.add('最多添加 ' + maximum + ' 个标签')
        continue
      }
      next.add(tag)
    }
    if (next.size !== tags.length) commit([...next])
    type(pending.join('，'))
    notify([...problems].join('，'))
  }

  function focus(index?: number) {
    const button = index === undefined ? undefined : flow.current?.querySelectorAll('button')[index]
    ;(button ?? field.current)?.focus({ preventScroll: true })
  }
  function remove(index: number) {
    commit(tags.filter((_, i) => i !== index))
    notify('')
    focus()
  }

  function keys(e: KeyboardEvent<HTMLInputElement>) {
    if (
      disabled ||
      composing.current ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return
    if ((e.key === 'Enter' && draft.trim()) || separators.test(e.key)) add(draft)
    else if (e.key === 'Backspace' && !draft && tags.length && !e.repeat) remove(tags.length - 1)
    else if (e.key === 'Escape' && (draft || notice)) {
      type('')
      notify('')
    } else if (e.key === 'ArrowLeft' && !draft && tags.length && !e.shiftKey) focus(tags.length - 1)
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  return (
    <span style={style} className={['yuani-tag-input', className].filter(Boolean).join(' ')}>
      <span
        className="yuani-input yuani-tag-field"
        data-disabled={disabled || undefined}
        onClick={(e) => {
          if (!disabled && !(e.target as Element).closest('button')) focus()
        }}
      >
        <span ref={flow} className="yuani-tag-values">
          {tags.map((tag, i) => (
            <span className="yuani-tag-token" key={tag}>
              <span>{tag}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={'删除' + tag}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => remove(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' || e.key === 'Delete') remove(i)
                    else if (e.key === 'ArrowLeft') focus(Math.max(0, i - 1))
                    else if (e.key === 'ArrowRight') focus(i + 1)
                    else return
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                >
                  <X aria-hidden size={13} />
                </button>
              )}
            </span>
          ))}
          <input
            {...props}
            type="text"
            ref={field}
            form={form}
            size={1}
            disabled={disabled}
            required={required && !tags.length}
            aria-required={required}
            value={draft}
            autoComplete="off"
            enterKeyHint="done"
            aria-describedby={[description, id].filter(Boolean).join(' ')}
            placeholder={tags.length ? '' : placeholder}
            onCompositionStart={() => {
              composing.current = true
            }}
            onCompositionEnd={(e) => {
              composing.current = false
              type(e.currentTarget.value)
            }}
            onChange={(e) => {
              const text = e.currentTarget.value
              if (!composing.current && separators.test(text.slice(-1))) add(text)
              else {
                type(text)
                notify('')
              }
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData('text')
              if (composing.current || !separators.test(text)) return
              e.preventDefault()
              const input = e.currentTarget
              add(
                draft.slice(0, input.selectionStart ?? draft.length) +
                  text +
                  draft.slice(input.selectionEnd ?? draft.length),
              )
            }}
            onKeyDown={keys}
          />
        </span>
        {!disabled && draft.trim() && (
          <button
            type="button"
            className="yuani-tag-action"
            aria-label="添加标签"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              add(draft)
              focus()
            }}
          >
            <Plus aria-hidden size={16} />
          </button>
        )}
        {!disabled && clearable && tags.length > 0 && (
          <button
            type="button"
            className="yuani-tag-action"
            aria-label="清空标签"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              commit([])
              type('')
              notify('')
              focus()
            }}
          >
            <CircleX aria-hidden size={16} />
          </button>
        )}
      </span>
      <span
        role="status"
        id={id}
        aria-atomic="true"
        className="yuani-tag-status"
        data-notice={!!notice || undefined}
      >
        {notice || '已有 ' + tags.length + ' 个标签。回车或逗号添加，输入为空时退格删除最后一项。'}
      </span>
      {name &&
        tags.map((tag) => (
          <input key={tag} name={name} form={form} type="hidden" disabled={disabled} value={tag} />
        ))}
    </span>
  )
}
