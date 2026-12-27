import { editorTranslator } from './editorLanguage.ts'
import { useYuaniLocale } from './localeContext.ts'
import { EditorViews, type CodeView } from './editorViews.tsx'
import { cleanRichText, exceedsRichBudget, richLimitMessage } from './richTextHtml.ts'
import { highlight } from './codeHighlight.tsx'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from 'react'

export type CodeLanguage = 'javascript' | 'json' | 'css' | 'html' | 'plaintext'
export type CodeEditorProps = {
  ref?: Ref<HTMLTextAreaElement>
  value?: string
  defaultValue?: string
  onChange?: (code: string) => void
  language?: CodeLanguage
  theme?: 'light' | 'dark'
  showViewSwitch?: boolean
  lineNumbers?: boolean
  tabSize?: number
  height?: number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  id?: string
  name?: string
  form?: string
  'aria-label'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  className?: string
  style?: CSSProperties
}

const languages = { javascript: 'JavaScript', json: 'JSON', css: 'CSS', html: 'HTML', plaintext: '纯文本' }

function indentation(text: string, start: number, end: number, width: number, outdent: boolean) {
  const spaces = ' '.repeat(width)
  if (!outdent && start === end)
    return { from: start, to: end, insert: spaces, anchor: start + width, focus: start + width }
  const from = start === 0 ? 0 : text.lastIndexOf('\n', start - 1) + 1
  // A selection ending at column one doesn't include that line.
  const last = end > start && text[end - 1] === '\n' ? end - 1 : end
  const newline = text.indexOf('\n', last)
  const to = newline === -1 ? text.length : newline
  const lines = text.slice(from, to).split('\n')
  const trim = new RegExp('^(?:\\t| {1,' + width + '})')
  const next = lines.map((line) => (outdent ? line.replace(trim, '') : spaces + line))
  const insert = next.join('\n')
  const anchor = Math.max(from, start + next[0].length - lines[0].length)
  const focus =
    lines.length === 1
      ? Math.max(anchor, end + insert.length - (to - from))
      : end + insert.length - (to - from)
  return { from, to, insert, anchor, focus }
}

export function CodeEditor({
  ref,
  value,
  defaultValue = '',
  onChange,
  language = 'javascript',
  theme = 'light',
  showViewSwitch = true,
  lineNumbers = true,
  tabSize = 2,
  height = 196,
  placeholder: placeholderProp,
  disabled = false,
  readOnly = false,
  id,
  name,
  form,
  className,
  style,
  'aria-label': labelProp,
  'aria-describedby': description,
  'aria-invalid': invalid,
}: CodeEditorProps) {
  const locale = useYuaniLocale()
  const english = locale.name.startsWith('en')
  const editorText = editorTranslator(locale)
  const label = labelProp ?? editorText('代码编辑器')
  const placeholder = placeholderProp ?? editorText('输入代码…')
  const instruction = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const colors = useRef<HTMLPreElement>(null)
  const numbers = useRef<HTMLPreElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const [local, store] = useState(defaultValue)
  const [escape, release] = useState(false)
  const [position, locate] = useState({ row: 1, col: 1 })
  const text = (value ?? local).replace(/\r\n?/g, '\n')
  const width = Number.isFinite(tabSize) ? Math.min(8, Math.max(1, Math.floor(tabSize))) : 2
  const [mode, switchView] = useState<CodeView>('code')
  const views = showViewSwitch && language === 'html'
  const view = views ? mode : 'code'
  const preview = useMemo(
    () =>
      view === 'code' ? '' : exceedsRichBudget(text) ? editorText(richLimitMessage) : cleanRichText(text),
    [text, view, english],
  )
  useLayoutEffect(() => {
    if (!views) switchView('code')
  }, [views])
  const tokens = useMemo(() => highlight(text, language), [text, language])
  const count = text.split('\n').length
  const gutter = useMemo(
    () => (lineNumbers ? Array.from({ length: count }, (_, i) => String(i + 1)).join('\n') : ''),
    [count, lineNumbers],
  )
  useImperativeHandle(ref, () => input.current!, [])
  function sync() {
    const node = input.current!
    colors.current!.style.transform = 'translate(' + -node.scrollLeft + 'px,' + -node.scrollTop + 'px)'
    if (numbers.current) numbers.current.style.transform = 'translateY(' + -node.scrollTop + 'px)'
    line.current!.style.transform = 'translateY(' + -node.scrollTop + 'px)'
  }
  function caret() {
    const node = input.current!
    const pos = node.selectionDirection === 'backward' ? node.selectionStart : node.selectionEnd
    const before = node.value.slice(0, pos)
    const row = before.split('\n').length
    const col = pos - before.lastIndexOf('\n')
    locate((old) => (old.row === row && old.col === col ? old : { row, col }))
  }
  // An initial DOM value can leave the caret at the end of the document.
  // Start at the first line without disturbing subsequent edits or selections.
  useLayoutEffect(() => {
    input.current?.setSelectionRange(0, 0)
  }, [])
  useLayoutEffect(() => {
    sync()
    caret()
  }, [text, lineNumbers, height, width, view])
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      store(defaultValue)
      release(false)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])
  function change(next: string) {
    store(next)
    onChange?.(next)
  }
  function key(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (readOnly || disabled || e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'Escape') {
      e.stopPropagation()
      e.preventDefault()
      release(true)
      return
    }
    if (escape) {
      release(false)
      if (e.key === 'Tab') return
    }
    if (e.key !== 'Tab' && e.key !== 'Enter') return
    const node = e.currentTarget
    const start = node.selectionStart,
      end = node.selectionEnd,
      direction = node.selectionDirection
    const leading =
      text.slice(start === 0 ? 0 : text.lastIndexOf('\n', start - 1) + 1, start).match(/^[ \t]*/)?.[0] ?? ''
    const newline = '\n' + leading + (/[\[{(]$/.test(text.slice(0, start)) ? ' '.repeat(width) : '')
    if (e.key === 'Enter' && newline === '\n') return
    e.preventDefault()
    const { from, to, insert, anchor, focus } =
      e.key === 'Tab'
        ? indentation(text, start, end, width, e.shiftKey)
        : {
            from: start,
            to: end,
            insert: newline,
            anchor: start + newline.length,
            focus: start + newline.length,
          }
    if (text.slice(from, to) === insert) return
    node.setSelectionRange(from, to)
    // Native insertion participates in undo/redo with ordinary typing.
    if (!node.ownerDocument.execCommand?.(insert ? 'insertText' : 'delete', false, insert)) {
      node.setRangeText(insert, from, to, 'end')
      change(node.value)
    }
    node.setSelectionRange(anchor, focus, direction)
    sync()
    caret()
  }
  return (
    <div
      className={['yuani-code-editor', className].filter(Boolean).join(' ')}
      data-theme={theme}
      style={style}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      {views && (
        <div className="yuani-code-views">
          <EditorViews kind="code" view={view} change={switchView} disabled={disabled} />
          <span>HTML · {view === 'code' ? editorText('源码') : editorText('仅预览支持的格式')}</span>
        </div>
      )}
      <div
        className="yuani-code-body"
        data-view={view}
        style={{ height: Number.isFinite(height) ? Math.max(88, height) : 196 }}
      >
        <div className="yuani-code-area" hidden={view === 'preview'} style={{ tabSize: width }}>
          {lineNumbers && (
            <div className="yuani-code-gutter" aria-hidden>
              <pre ref={numbers}>{gutter}</pre>
            </div>
          )}
          <div className="yuani-code-panel">
            <div
              className="yuani-code-active"
              aria-hidden
              ref={line}
              style={{ top: 'calc(var(--yuani-space-3) + ' + (position.row - 1) * 22 + 'px)' }}
            />
            <pre ref={colors} aria-hidden className="yuani-code-overlay">
              {tokens}
            </pre>
            <textarea
              ref={input}
              id={id}
              name={name}
              form={form}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              aria-label={label}
              aria-invalid={invalid}
              aria-describedby={
                [description, !disabled && !readOnly && instruction].filter(Boolean).join(' ') || undefined
              }
              value={text}
              readOnly={readOnly}
              disabled={disabled}
              placeholder={placeholder}
              wrap="off"
              onChange={(event) => change(event.currentTarget.value)}
              onScroll={sync}
              onSelect={caret}
              onKeyDown={key}
              onBlur={() => release(false)}
            />
          </div>
        </div>
        {view !== 'code' && (
          <div
            className="yuani-code-preview yuani-rich-paper"
            role="region"
            aria-label={label + (english ? ' preview' : '预览')}
            tabIndex={disabled ? -1 : 0}
            dangerouslySetInnerHTML={{ __html: preview }}
          />
        )}
      </div>
      <div className="yuani-code-status">
        <span>{editorText(languages[language])}</span>
        {view !== 'preview' && !disabled && !readOnly && (
          <span id={instruction} data-escape={escape || undefined}>
            {escape ? editorText('按 Tab 离开') : editorText('Esc 后 Tab 离开')}
          </span>
        )}
        {view !== 'preview' ? (
          <span>
            {english ? 'Ln' : '行'} {position.row} · {english ? 'Col' : '列'} {position.col}
          </span>
        ) : (
          <span>{editorText('只读预览 · 不执行脚本')}</span>
        )}
      </div>
    </div>
  )
}
