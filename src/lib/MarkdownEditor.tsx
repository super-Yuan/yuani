import {
  useDeferredValue,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react'
import { Bold, Italic, Code, ListChecks, Heading2, Quote, Link2, List, Strikethrough } from 'lucide-react'
import { Segmented } from './Segmented.tsx'
import { MarkdownView } from './MarkdownView.tsx'

export type MarkdownMode = 'edit' | 'split' | 'preview'
export type MarkdownEditorProps = {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  mode?: MarkdownMode
  defaultMode?: MarkdownMode
  onModeChange?: (mode: MarkdownMode) => void
  toolbar?: boolean
  showCount?: boolean
  height?: number
  placeholder?: string
  readOnly?: boolean
  disabled?: boolean
  'aria-label'?: string
  id?: string
  name?: string
  form?: string
  ref?: Ref<HTMLTextAreaElement>
  className?: string
  style?: CSSProperties
}
const modes = [
  { value: 'edit', label: '编辑' },
  { value: 'split', label: '对照' },
  { value: 'preview', label: '预览' },
]
const formats = [
  ['小标题', Heading2, '## '],
  ['加粗', Bold, '**', 'b'],
  ['斜体', Italic, '*', 'i'],
  ['删除线', Strikethrough, '~~'],
  ['行内代码', Code, '\x60'],
  ['引用', Quote, '> '],
  ['无序列表', List, '- '],
  ['任务清单', ListChecks, '- [ ] '],
  ['链接', Link2, '[', 'k'],
] as const

function edit(input: HTMLTextAreaElement, mark: string) {
  const { value, selectionStart: a, selectionEnd: b } = input
  if (mark.endsWith(' ')) {
    const start = a ? value.lastIndexOf('\n', a - 1) + 1 : 0
    const lines = value.slice(start, b).split('\n')
    if (b > a && !lines.at(-1)) lines.pop()
    const remove = lines.every((line) => line.startsWith(mark))
    const text = lines.map((line) => (remove ? line.slice(mark.length) : mark + line)).join('\n')
    return {
      start,
      end: start + lines.join('\n').length,
      text,
      from: a === b ? text.length : 0,
      to: text.length,
    }
  }
  const selected = value.slice(a, b)
  const link = mark === '['
  if (!link && a >= mark.length && value.slice(a - mark.length, a) === mark && value.startsWith(mark, b)) {
    return { start: a - mark.length, end: b + mark.length, text: selected, from: 0, to: selected.length }
  }
  const label = selected || (link ? '链接文字' : '文字')
  const text = mark + label + (link ? '](https://)' : mark)
  const from = link ? label.length + 3 : mark.length
  return { start: a, end: b, text, from, to: from + (link ? 8 : label.length) }
}

export function MarkdownEditor({
  value,
  defaultValue = '',
  onChange,
  mode,
  defaultMode = 'split',
  onModeChange,
  toolbar = true,
  showCount = true,
  height = 224,
  placeholder = '用 Markdown 记录想法…',
  readOnly = false,
  disabled = false,
  'aria-label': label = 'Markdown 编辑器',
  id,
  name,
  form,
  ref,
  className = '',
  style,
}: MarkdownEditorProps) {
  const [draft, write] = useState(defaultValue)
  const [view, setView] = useState(defaultMode)
  const text = value ?? draft,
    current = mode ?? view
  const previewText = useDeferredValue(text)
  const source = useRef<HTMLTextAreaElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => source.current!, [])
  useEffect(() => {
    const owner = source.current?.form
    function reset() {
      write(defaultValue)
      setView(defaultMode)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, defaultMode, form])
  function change(next: string) {
    if (value === undefined) write(next)
    onChange?.(next)
  }
  function apply(mark: string) {
    const input = source.current
    if (!input || readOnly || disabled || current === 'preview') return
    const { start, end, text, from, to } = edit(input, mark)
    input.focus({ preventScroll: true })
    input.setSelectionRange(start, end)
    // Preserve native undo when the browser can group an insert as a single edit.
    if (!input.ownerDocument.execCommand?.('insertText', false, text)) {
      input.setRangeText(text, start, end)
      change(input.value)
    }
    input.setSelectionRange(start + from, start + to)
  }
  const size = Number.isFinite(height) ? Math.max(100, Math.min(height, 1600)) : 224
  return (
    <div
      className={'yuani-md ' + className}
      style={style}
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      data-mode={current}
      data-disabled={disabled}
    >
      <div className="ym-toolbar">
        <Segmented
          aria-label="显示方式"
          options={modes}
          value={current}
          disabled={disabled}
          onChange={(next) => {
            setView(next as MarkdownMode)
            onModeChange?.(next as MarkdownMode)
          }}
        />
        {toolbar && !readOnly && current !== 'preview' && (
          <div role="group" aria-label="排版工具" className="ym-tools">
            {formats.map(([name, Icon, mark, key]) => (
              <button
                key={name}
                type="button"
                disabled={disabled}
                title={name + (key ? ' (Ctrl / ⌘ + ' + key.toUpperCase() + ')' : '')}
                aria-label={name}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => apply(mark)}
              >
                <Icon size={16} aria-hidden />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="ym-pages" style={{ '--ym-height': size + 'px' } as CSSProperties}>
        <textarea
          ref={source}
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(e) => change(e.currentTarget.value)}
          hidden={current === 'preview'}
          disabled={disabled}
          readOnly={readOnly}
          spellCheck={false}
          id={id}
          name={name}
          form={form}
          onKeyDown={(e) => {
            if (readOnly || e.nativeEvent.isComposing || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey))
              return
            const action = formats.find((entry) => entry[3] === e.key.toLowerCase())
            if (action) {
              e.preventDefault()
              apply(action[2])
            }
          }}
          onScroll={(e) => {
            const target = preview.current,
              input = e.currentTarget
            if (target && current === 'split')
              target.scrollTop =
                (input.scrollTop / Math.max(1, input.scrollHeight - input.clientHeight)) *
                (target.scrollHeight - target.clientHeight)
          }}
        />
        {current !== 'edit' && (
          <div
            className="ym-reader"
            tabIndex={disabled ? -1 : 0}
            inert={disabled}
            ref={preview}
            role="region"
            aria-label={label + '预览'}
          >
            <MarkdownView text={previewText} />
          </div>
        )}
      </div>
      {showCount && (
        <div className="ym-count">
          <span>{readOnly ? '只读' : 'Markdown'}</span>
          {Array.from(text).length} 字符 · {text.split('\n').length} 行
        </div>
      )}
    </div>
  )
}
