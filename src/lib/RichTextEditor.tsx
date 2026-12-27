import { editorTranslator } from './editorLanguage.ts'
import { useYuaniLocale } from './localeContext.ts'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Undo2,
  Redo2,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Highlighter,
  Baseline,
  List,
  ListOrdered,
  TextQuote,
  RemoveFormatting,
  Link2,
  Link2Off,
  ImagePlus,
  Table2,
  Minus,
  Search,
  Maximize2,
  Minimize2,
  X,
  Check,
  Code2,
  IndentDecrease,
  IndentIncrease,
  Superscript,
  Subscript,
  MoreHorizontal,
  ArrowDown,
  ArrowUp,
  Rows3,
  Columns3,
  Trash2,
  Type,
  Pilcrow,
  Heading1,
  Heading2,
  Heading3,
} from 'lucide-react'
import { CodeEditor } from './CodeEditor.tsx'
import { EditorViews, type RichView } from './editorViews.tsx'
import { Tooltip } from './Tooltip.tsx'
import {
  cleanRichText,
  richImageUrl,
  richLinkUrl,
  richHtmlLimit,
  exceedsRichBudget,
  richLimitMessage,
} from './richTextHtml.ts'
import {
  insertRichImage,
  insertRichHtml,
  insertRichTable,
  editRichTable,
  setRichLink,
  findRichText,
  replaceRichText,
} from './richTextActions.ts'
import { RichHistory } from './richTextHistory.ts'

export type RichTextEditorProps = {
  ref?: Ref<HTMLDivElement>
  value?: string
  defaultValue?: string
  onChange?: (html: string) => void
  onTextChange?: (text: string) => void
  toolbar?: boolean | 'compact' | 'full'
  showViewSwitch?: boolean
  showCount?: boolean
  allowImages?: boolean
  maxLength?: number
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
const labels = {
  undo: ['撤销', Undo2],
  redo: ['重做', Redo2],
  block: ['段落样式', Pilcrow],
  size: ['字号', Type],
  bold: ['加粗', Bold],
  italic: ['斜体', Italic],
  underline: ['下划线', Underline],
  strikeThrough: ['删除线', Strikethrough],
  color: ['文字与高亮颜色', Baseline],
  insertUnorderedList: ['无序列表', List],
  insertOrderedList: ['有序列表', ListOrdered],
  align: ['段落对齐', AlignLeft],
  blockquote: ['引用', TextQuote],
  link: ['插入链接', Link2],
  image: ['插入图片', ImagePlus],
  table: ['表格', Table2],
  more: ['更多格式', MoreHorizontal],
  pre: ['代码块', Code2],
  rule: ['分隔线', Minus],
  superscript: ['上标', Superscript],
  subscript: ['下标', Subscript],
  indent: ['增加缩进', IndentIncrease],
  outdent: ['减少缩进', IndentDecrease],
  removeFormat: ['清除格式', RemoveFormatting],
  p: ['正文', Pilcrow],
  h1: ['一级标题', Heading1],
  h2: ['二级标题', Heading2],
  h3: ['三级标题', Heading3],
  justifyLeft: ['左对齐', AlignLeft],
  justifyCenter: ['居中对齐', AlignCenter],
  justifyRight: ['右对齐', AlignRight],
  justifyFull: ['两端对齐', AlignJustify],
} satisfies Record<string, [string, typeof Bold]>
type Tool = keyof typeof labels
type Panel = 'block' | 'size' | 'color' | 'align' | 'link' | 'image' | 'table' | 'more' | 'find'
const blocks: Tool[] = ['p', 'h1', 'h2', 'h3', 'blockquote', 'pre']
const aligns: Tool[] = ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull']
const toggles: Tool[] = [
  'bold',
  'italic',
  'underline',
  'strikeThrough',
  'superscript',
  'subscript',
  'insertUnorderedList',
  'insertOrderedList',
  ...aligns,
]
const sizes = ['10', '13', '16', '18', '24', '32', '48']
const tones = [
  ['石墨', '#202b40'],
  ['深灰', '#59677c'],
  ['蓝色', '#2455db'],
  ['紫色', '#763cc9'],
  ['洋红', '#bc3074'],
  ['红色', '#c13932'],
  ['橙色', '#b9570d'],
  ['绿色', '#137455'],
]
const fills = [
  ['灰色', '#e5e9f1'],
  ['浅蓝', '#daebff'],
  ['浅紫', '#eae1ff'],
  ['浅粉', '#fbe0ee'],
  ['浅红', '#ffdfd8'],
  ['橙黄', '#ffe2b5'],
  ['浅黄', '#fff3a7'],
  ['浅绿', '#c8f3e2'],
]
const updates = [
  ['addRow', '下方插入行', Rows3],
  ['addColumn', '右侧插入列', Columns3],
  ['removeRow', '删除当前行', Minus],
  ['removeColumn', '删除当前列', Minus],
  ['removeTable', '删除表格', Trash2],
] as const
function empty(html: string) {
  return !/<(?:img|table|hr)\b/i.test(html) && !html.replace(/<[^>]+>|&nbsp;|\u200b/g, '').trim()
}
function nodeOf(range?: Range | null) {
  const n = range?.startContainer
  return n?.nodeType === 1 ? (n as Element) : n?.parentElement
}
function textCount(html: string) {
  const text = html.replace(/<[^>]+>|\s|&nbsp;|\u200b/g, '').replace(/&(?:[a-z]+|#\d+|#x[a-f\d]+);/gi, 'x')
  return Array.from(text).length
}
function organize(width: number, compact: boolean, images: boolean, touch: boolean) {
  const groups: Tool[][] = [
    ['undo', 'redo'],
    ['block', 'size'],
    ['bold', 'italic', 'underline', 'strikeThrough', 'color'],
    ['insertUnorderedList', 'insertOrderedList', 'align', 'blockquote'],
    ['link', ...(images ? ['image' as const] : []), 'table'],
  ]
  const priority: Tool[] = [
    'bold',
    'block',
    'italic',
    'insertUnorderedList',
    'undo',
    'redo',
    'link',
    'underline',
    'color',
    'align',
    'size',
    'image',
    'table',
    'strikeThrough',
    'insertOrderedList',
    'blockquote',
  ]
  const show = new Set<Tool>()
  const unit = touch ? 48 : 36
  let available = width - 18 - unit
  for (const name of priority) {
    if (name === 'image' && !images) continue
    if (compact && show.size >= 8) break
    const newGroup = !groups.find((group) => group.includes(name))?.some((k) => show.has(k))
    const needed = (name === 'block' ? 96 : name === 'size' ? 64 : unit) + (newGroup && show.size ? 10 : 0)
    if (available < needed) continue
    available -= needed
    show.add(name)
  }
  return {
    groups: groups.map((g) => g.filter((k) => show.has(k))).filter((g) => g.length),
    more: [
      ...groups.flat().filter((k) => !show.has(k)),
      ...(['pre', 'rule', 'superscript', 'subscript', 'outdent', 'indent', 'removeFormat'] as Tool[]),
    ],
  }
}

export function RichTextEditor({
  value,
  defaultValue = '',
  onChange,
  onTextChange,
  ref,
  toolbar = true,
  showViewSwitch = true,
  showCount = true,
  allowImages = true,
  maxLength,
  height = 156,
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
}: RichTextEditorProps) {
  const locale = useYuaniLocale()
  const english = locale.name.startsWith('en')
  const editorText = editorTranslator(locale)
  const label = labelProp ?? editorText('富文本编辑器')
  const placeholder = placeholderProp ?? editorText('写下你的想法…')
  const help = useId()
  const panelId = useId()
  const editor = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLElement | null>(null)
  const saved = useRef<Range | null>(null)
  const composing = useRef(false)
  const applying = useRef(false)
  const finding = useRef(false)
  const [initial] = useState(() => ({ __html: cleanRichText(value ?? defaultValue, allowImages) }))
  const rendered = useRef(initial.__html)
  const [local, store] = useState(initial.__html)
  const [history] = useState(() => new RichHistory(initial.__html))
  const undoStack = useRef(history)
  const [active, mark] = useState('')
  const [index, choose] = useState(0)
  const [width, resize] = useState(360)
  const [touch, coarse] = useState(false)
  const [panel, open] = useState<Panel>()
  const [full, expand] = useState(false)
  const [error, warn] = useState(() => (exceedsRichBudget(value ?? defaultValue) ? richLimitMessage : ''))
  const [address, url] = useState('')
  const [caption, describe] = useState('')
  const [source, load] = useState('')
  const [grid, highlight] = useState(0)
  const [term, search] = useState('')
  const [substitute, replace] = useState('')
  const [hit, go] = useState(0)
  const [total, count] = useState(0)
  const html = useMemo(
    () => (value === undefined && allowImages ? local : cleanRichText(value ?? local, allowImages)),
    [value, local, allowImages],
  )
  const characters = useMemo(() => (showCount ? textCount(html) : 0), [showCount, html])
  const [mode, switchView] = useState<RichView>('edit')
  const [draft, writeDraft] = useState<string>()
  const hasTools = !!toolbar && !readOnly
  const views = showViewSwitch && hasTools
  const view = views ? mode : 'edit'
  const locked = disabled || readOnly || view !== 'edit'
  const sourceEditor = useRef<HTMLTextAreaElement>(null)
  const { groups, more } = organize(width, toolbar === 'compact', allowImages, touch)
  const sequence: Tool[] = [...groups.flat(), 'more']
  const tabStop = index < sequence.length ? index : 0
  const pressed = active.split('|')
  const block = (blocks.find((k) => pressed[0] === k) ?? 'p') as Tool
  const inTable = pressed.includes('table')
  const size = pressed[1] || ''
  const selection = () => editor.current?.ownerDocument.getSelection()
  useImperativeHandle(ref, () => editor.current!, [])

  function track() {
    const root = editor.current
    const sel = selection()
    if (!root || !sel?.rangeCount) return
    const range = sel.getRangeAt(0)
    if (!root.contains(range.commonAncestorContainer)) return
    saved.current = range.cloneRange()
    undoStack.current.remember(root, range)
    const doc = root.ownerDocument
    const el = nodeOf(range)
    const type = el?.closest('blockquote,pre,h1,h2,h3')?.tagName.toLowerCase() || 'p'
    const flags = toggles.filter((k) => doc.queryCommandState?.(k))
    mark(
      [
        type,
        Math.round(parseFloat(doc.defaultView!.getComputedStyle(el ?? root).fontSize)),
        ...flags,
        el?.closest('td,th') ? 'table' : '',
        el?.closest('a') ? 'link' : '',
      ].join('|'),
    )
  }
  function restore(range = saved.current, focus = true) {
    const root = editor.current!
    if (focus) root.focus({ preventScroll: true })
    const sel = selection()
    if (!sel) return
    if (!range || !root.contains(range.commonAncestorContainer)) {
      range = root.ownerDocument.createRange()
      range.selectNodeContents(root)
      range.collapse(false)
    }
    sel.removeAllRanges()
    sel.addRange(range)
    saved.current = range.cloneRange()
  }
  function sync(next: string) {
    rendered.current = next
    store(next)
    onChange?.(next)
    onTextChange?.(next ? editor.current!.innerText : '')
  }
  function changeView(next: RichView) {
    if (next === view || disabled) return
    if (view === 'edit') track()
    if (next === 'preview' && view === 'edit') {
      // Use the serialized value, including canonical link attributes, in read-only preview.
      saved.current = undoStack.current.restore(editor.current!, 0).range
    }
    if (next === 'source' && draft === undefined) {
      writeDraft(
        rendered.current.replace(
          /(<\/(?:p|h[1-4]|div|li|ul|ol|blockquote|tr|thead|tbody|table|pre)>)(?=<)/gi,
          '$1\n',
        ),
      )
    }
    open(undefined)
    warn('')
    switchView(next)
  }
  function changeSource(raw: string) {
    if (disabled || view !== 'source') return
    if (exceedsRichBudget(raw)) {
      warn(richLimitMessage)
      return
    }
    // Keep the user's incomplete markup out of the DOM and the submitted field.
    const next = cleanRichText(
      raw.replace(/(<\/(?:p|h[1-4]|div|li|ul|ol|blockquote|tr|thead|tbody|table|pre)>)\n(?=<)/gi, '$1'),
      allowImages,
    )
    if (maxLength !== undefined && next.length > maxLength && next.length > rendered.current.length) {
      warn('内容超出 ' + maxLength + ' 字符的存储限制，已保留上一步。')
      return
    }
    writeDraft(raw)
    warn('')
    if (next === rendered.current) return
    editor.current!.innerHTML = next
    saved.current = null
    mark('')
    undoStack.current.push(next, 'source')
    sync(next)
  }
  function step(by: -1 | 0 | 1) {
    if (locked || (by === -1 && !undoStack.current.canUndo) || (by === 1 && !undoStack.current.canRedo))
      return
    writeDraft(undefined)
    const point = undoStack.current.restore(editor.current!, by)
    restore(point.range)
    if (point.html !== rendered.current) sync(point.html)
    track()
  }
  function publish(kind = '') {
    if (locked || composing.current || applying.current) return
    const root = editor.current!
    const raw = root.innerHTML
    if (exceedsRichBudget(raw)) {
      step(0)
      warn(richLimitMessage)
      return
    }
    const result = cleanRichText(raw, allowImages)
    const next = empty(result) && !root.textContent ? '' : result
    if (next !== rendered.current) {
      if (maxLength !== undefined && next.length > maxLength && next.length > rendered.current.length) {
        step(0)
        warn('内容超出 ' + maxLength + ' 字符的存储限制，已保留上一步。')
        return
      }
      warn('')
      writeDraft(undefined)
      undoStack.current.push(next, kind)
      sync(next)
    }
    track()
  }
  function commit(action: (root: HTMLElement) => unknown) {
    if (locked || !editor.current) return
    warn('')
    open(undefined)
    restore()
    track()
    applying.current = true
    try {
      action(editor.current)
    } finally {
      applying.current = false
    }
    publish()
  }
  function command(key: string, arg?: string) {
    commit((root) => root.ownerDocument.execCommand(key, false, arg))
  }
  useLayoutEffect(() => {
    const root = editor.current!
    if (!composing.current && html !== rendered.current) {
      root.innerHTML = html
      rendered.current = html
      writeDraft(undefined)
      undoStack.current = new RichHistory(html)
      saved.current = null
      mark('')
      warn(exceedsRichBudget(value ?? '') ? richLimitMessage : '')
      open(undefined)
    }
  })
  useLayoutEffect(() => {
    const root = editor.current!
    const owner = field.current?.form
    const doc = root.ownerDocument
    function reset() {
      if (value === undefined) {
        writeDraft(undefined)
        switchView('edit')
        store(cleanRichText(defaultValue, allowImages))
      }
    }
    function changed() {
      expand(doc.fullscreenElement === frame.current)
    }
    function before(event: InputEvent) {
      if (locked || composing.current || applying.current) return
      if (event.inputType === 'historyUndo' || event.inputType === 'historyRedo') {
        event.preventDefault()
        step(event.inputType === 'historyUndo' ? -1 : 1)
      } else track()
    }
    owner?.addEventListener('reset', reset)
    doc.addEventListener('fullscreenchange', changed)
    if (!locked) {
      root.addEventListener('beforeinput', before)
      doc.addEventListener('selectionchange', track)
    } else open(undefined)
    return () => {
      owner?.removeEventListener('reset', reset)
      doc.removeEventListener('fullscreenchange', changed)
      root.removeEventListener('beforeinput', before)
      doc.removeEventListener('selectionchange', track)
    }
  }, [locked, defaultValue, form, value === undefined, onChange, onTextChange, allowImages])
  useLayoutEffect(() => {
    if (!views) switchView('edit')
    if (view === 'edit') undoStack.current.separate()
  }, [views, view])
  useLayoutEffect(() => {
    const host = frame.current!
    const mq = window.matchMedia('(pointer:coarse)')
    function measure() {
      resize(host.clientWidth)
      coarse(mq.matches)
    }
    const obs = new ResizeObserver(measure)
    obs.observe(host)
    mq.addEventListener('change', measure)
    measure()
    return () => {
      obs.disconnect()
      mq.removeEventListener('change', measure)
    }
  }, [])
  function dismiss(focus = true) {
    open(undefined)
    load('')
    warn('')
    if (focus) restore()
  }
  function present(next: Panel, target?: HTMLElement) {
    if (locked) return
    if (panel === next) {
      dismiss()
      return
    }
    track()
    anchor.current = target ?? bar.current
    warn('')
    load('')
    highlight(0)
    if (next === 'link') {
      const a = nodeOf(saved.current)?.closest('a')
      url(a?.getAttribute('href') ?? '')
      describe(a?.textContent ?? saved.current?.toString() ?? '')
    }
    if (next === 'image') describe('')
    if (next === 'find') {
      const query = saved.current?.toString().slice(0, 128) ?? ''
      search(query)
      go(0)
      count(query ? findRichText(editor.current!, query).total : 0)
    }
    open(next)
  }
  useLayoutEffect(() => {
    if (!panel || !popup.current || !frame.current) return
    const box = popup.current
    const host = frame.current
    const doc = host.ownerDocument
    const view = doc.defaultView!
    const target = anchor.current
    box.showPopover?.()
    function place() {
      const vp = view.visualViewport
      const top = vp?.offsetTop ?? 0
      const left = vp?.offsetLeft ?? 0
      const bottom = top + (vp?.height ?? view.innerHeight)
      let rect = (target?.isConnected ? target : (bar.current ?? host)).getBoundingClientRect()
      if (panel === 'find') {
        const outer = host.getBoundingClientRect()
        // Place search outside the text whenever the viewport has enough room.
        if (Math.max(outer.top - top, bottom - outer.bottom) >= box.scrollHeight + 22) rect = outer
      }
      const origin = panel === 'find' ? host.getBoundingClientRect().right - box.offsetWidth : rect.left
      const below = bottom - rect.bottom - 14
      const above = rect.top - top - 14
      const up = below < Math.min(300, box.scrollHeight + 4) && above > below
      box.style.maxHeight = Math.max(96, up ? above : below) + 'px'
      box.style.left =
        Math.max(left + 8, Math.min(origin, left + (vp?.width ?? view.innerWidth) - box.offsetWidth - 8)) +
        'px'
      box.style.top =
        Math.max(
          top + 8,
          Math.min(bottom - box.offsetHeight - 8, up ? rect.top - box.offsetHeight - 6 : rect.bottom + 6),
        ) + 'px'
    }
    function outside(e: Event) {
      if (!finding.current && !box.contains(e.target as Node) && !target?.contains(e.target as Node))
        dismiss(false)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(box)
    box.querySelector<HTMLElement>('[data-first], input:not([type=file])')?.focus({ preventScroll: true })
    if (!box.contains(doc.activeElement)) box.querySelector('button')?.focus({ preventScroll: true })
    doc.addEventListener('pointerdown', outside, true)
    doc.addEventListener('focusin', outside, true)
    doc.addEventListener('scroll', place, true)
    view.addEventListener('resize', place)
    view.visualViewport?.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      doc.removeEventListener('pointerdown', outside, true)
      doc.removeEventListener('focusin', outside, true)
      doc.removeEventListener('scroll', place, true)
      view.removeEventListener('resize', place)
      view.visualViewport?.removeEventListener('resize', place)
      if (box.isConnected) box.hidePopover?.()
    }
  }, [panel])
  function selectTool(key: Tool, target?: HTMLElement) {
    if (locked) return
    if (['block', 'size', 'color', 'align', 'more', 'table', 'image', 'link'].includes(key)) {
      present(key as Panel, panel === 'more' ? (anchor.current ?? undefined) : target)
      return
    }
    if (key === 'undo' || key === 'redo') {
      open(undefined)
      step(key === 'undo' ? -1 : 1)
      return
    }
    if (blocks.includes(key)) {
      command('formatBlock', block === key ? 'p' : key)
      return
    }
    if (key === 'rule') {
      commit((root) => insertRichHtml(root, '<hr><p><br></p>'))
      return
    }
    command(key)
  }
  function saveLink() {
    const href = richLinkUrl(address)
    if (!href) {
      warn('请输入完整的 http、https 或 mailto 地址。')
      return
    }
    commit((root) => setRichLink(root, href, caption.trim() || href))
  }
  const reading = useRef<FileReader | null>(null)
  useLayoutEffect(() => () => reading.current?.abort(), [])
  function imageFile(file: File) {
    reading.current?.abort()
    load('')
    if (file.size > 2 * 1024 * 1024 || !/^image\/(png|jpeg|gif|webp)$/i.test(file.type)) {
      warn('请选择不超过 2 MB 的 PNG、JPEG、WebP 或 GIF 文件。')
      return
    }
    warn('')
    describe(file.name.replace(/\.[^.]+$/, ''))
    const reader = new FileReader()
    reading.current = reader
    reader.onload = () => {
      const src = richImageUrl(String(reader.result))
      if (!src) warn('无法识别这张图片，请检查文件格式。')
      else load(src)
    }
    reader.onerror = () => warn('图片读取失败，请重新选择。')
    reader.readAsDataURL(file)
  }
  function find(query: string, index: number) {
    const position = total ? (index + total) % total : 0
    const matches = findRichText(editor.current!, query, position)
    count(matches.total)
    go(matches.current ? position : 0)
    const range = matches.current ?? matches.others[0]
    if (!range) return
    // Selecting an editable DOM range moves focus away from the search field in Chromium.
    saved.current = range.cloneRange()
    const root = editor.current!
    const r = range.getBoundingClientRect()
    const box = root.getBoundingClientRect()
    if (r.top < box.top || r.bottom > box.bottom) root.scrollTop += r.top - box.top - box.height / 2
  }
  useLayoutEffect(() => {
    if (panel !== 'find' || !term || typeof Highlight === 'undefined' || !CSS.highlights) return
    const matches = findRichText(editor.current!, term, hit)
    if (!matches.current) return
    const current = new Highlight(matches.current)
    const others = new Highlight(...matches.others)
    CSS.highlights.set('yuani-rich-matches', others)
    CSS.highlights.set('yuani-rich-current', current)
    return () => {
      if (CSS.highlights.get('yuani-rich-current') === current) {
        CSS.highlights.delete('yuani-rich-matches')
        CSS.highlights.delete('yuani-rich-current')
      }
    }
  }, [panel, term, html, hit])
  function replaceMatch(all: boolean) {
    if (!term || !total) return
    if (rendered.current.length + (all ? total : 1) * (substitute.length - term.length) > richHtmlLimit) {
      warn(richLimitMessage)
      return
    }
    const root = editor.current!
    const focus = root.ownerDocument.activeElement as HTMLElement | null
    finding.current = true
    try {
      replaceRichText(root, term, substitute, all ? 'all' : hit)
      publish()
      find(term, all ? 0 : hit)
      if (focus && popup.current?.contains(focus)) focus.focus({ preventScroll: true })
    } finally {
      finding.current = false
    }
  }
  useLayoutEffect(() => {
    if (!full) return
    if (!locked) restore()
    if (view === 'source') sourceEditor.current?.focus({ preventScroll: true })
  }, [full])
  function toggleFull() {
    const el = frame.current!
    if (full) {
      if (document.fullscreenElement === el) void document.exitFullscreen()
      expand(false)
    } else if (el.requestFullscreen) {
      el.requestFullscreen().then(
        () => expand(true),
        () => expand(true),
      )
    } else expand(true)
  }
  function handleKeys(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (composing.current || e.nativeEvent?.isComposing) return
    if (e.key === 'Escape') {
      if (panel) {
        e.stopPropagation()
        e.preventDefault()
        dismiss()
      } else if (full) {
        e.preventDefault()
        e.stopPropagation()
        toggleFull()
      }
      return
    }
    if (view === 'source') {
      if (e.ctrlKey || e.metaKey) e.stopPropagation()
      return
    }
    if (locked) return
    if (panel && popup.current?.contains(e.target as Node)) {
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
        if (panel === 'link') {
          e.preventDefault()
          saveLink()
        }
        if (panel === 'find') {
          e.preventDefault()
          find(term, hit + (e.shiftKey ? -1 : 1))
        }
      }
      return
    }
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return
    const key = e.key.toLowerCase()
    if (key === 'z' || key === 'y') {
      e.preventDefault()
      e.stopPropagation()
      step(key === 'y' || e.shiftKey ? 1 : -1)
    } else if (hasTools && (key === 'k' || key === 'f')) {
      e.preventDefault()
      e.stopPropagation()
      present(key === 'k' ? 'link' : 'find', bar.current ?? undefined)
    }
  }
  function tool(key: Tool, dropdown = false) {
    const [rawName, Icon] = labels[key] as [string, typeof Bold]
    const name = editorText(rawName)
    const flag = blocks.includes(key) ? key === block : pressed.includes(key)
    const menu = ['block', 'size', 'color', 'align', 'more', 'table', 'image', 'link'].includes(key)
    const i = sequence.indexOf(key)
    const title =
      key === 'block'
        ? editorText(labels[block][0] as string)
        : key === 'size'
          ? size
            ? size + ' px'
            : editorText('字号')
          : name
    const button = (
      <button
        type="button"
        key={key}
        aria-label={name}
        data-tool={key}
        tabIndex={dropdown ? 0 : tabStop === i ? 0 : -1}
        disabled={disabled}
        aria-disabled={
          key === 'undo'
            ? !undoStack.current.canUndo
            : key === 'redo'
              ? !undoStack.current.canRedo
              : undefined
        }
        aria-expanded={menu && !dropdown ? panel === key : undefined}
        aria-pressed={toggles.includes(key) || blocks.includes(key) ? flag : undefined}
        aria-haspopup={menu ? 'dialog' : undefined}
        data-selected={flag || panel === key || undefined}
        onPointerDown={(event) => {
          if (event.button === 0) event.preventDefault()
        }}
        onFocus={() => {
          if (!dropdown) choose(i)
        }}
        onClick={(event) => selectTool(key, event.currentTarget)}
      >
        {dropdown ? (
          <>
            <Icon size={16} aria-hidden />
            {name}
            {flag && <Check size={14} aria-hidden />}
          </>
        ) : key === 'block' || key === 'size' ? (
          <>
            {title}
            <ChevronDown size={13} aria-hidden />
          </>
        ) : (
          <Icon size={16} aria-hidden />
        )}
      </button>
    )
    return dropdown ? (
      button
    ) : (
      <Tooltip key={key} content={name} disabled={disabled || !!panel}>
        {button}
      </Tooltip>
    )
  }
  function dialog() {
    if (panel === 'block' || panel === 'align' || panel === 'more') {
      const entries = panel === 'block' ? blocks : panel === 'align' ? aligns : more
      return <div className="yrt-options">{entries.map((key) => tool(key, true))}</div>
    }
    if (panel === 'size')
      return (
        <div className="yrt-options">
          {sizes.map((n, i) => (
            <button
              key={n}
              type="button"
              aria-pressed={size === n}
              onClick={() => command('fontSize', String(i + 1))}
            >
              <Type size={15} aria-hidden />
              {n} px{size === n && <Check size={14} aria-hidden />}
            </button>
          ))}
        </div>
      )
    if (panel === 'color')
      return (
        <>
          {[tones, fills].map((set, i) => (
            <div className="yrt-colors" key={i}>
              <strong>
                {i ? <Highlighter size={15} /> : <Baseline size={15} />}
                {i ? editorText('背景高亮') : editorText('文字颜色')}
              </strong>
              <div>
                {set.map(([n, c]) => (
                  <button
                    type="button"
                    key={c}
                    aria-label={
                      english ? (i ? 'Highlight ' : 'Text color ') + editorText(n) : (i ? '高亮' : '文字') + n
                    }
                    onClick={() => command(i ? 'hiliteColor' : 'foreColor', c)}
                  >
                    <span style={{ backgroundColor: c }} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button type="button" className="yrt-choice" onClick={() => command('removeFormat')}>
            <RemoveFormatting size={16} />
            {editorText('清除文字格式')}
          </button>
        </>
      )
    if (panel === 'table')
      return inTable ? (
        <div className="yrt-options">
          {updates.map(([op, text, Icon]) => (
            <button type="button" key={op} onClick={() => commit((root) => editRichTable(root, op))}>
              <Icon size={16} />
              {editorText(text)}
            </button>
          ))}
        </div>
      ) : (
        <>
          <strong>
            {grid
              ? english
                ? Math.ceil(grid / 8) + ' × ' + (((grid - 1) % 8) + 1) + ' table'
                : Math.ceil(grid / 8) + ' 行 × ' + (((grid - 1) % 8) + 1) + ' 列'
              : editorText('插入表格')}
          </strong>
          <div className="yrt-grid">
            {Array.from({ length: 48 }, (_, i) => {
              const y = 1 + Math.floor(i / 8),
                x = (i % 8) + 1
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={
                    english ? 'Insert ' + y + ' by ' + x + ' table' : '插入 ' + y + ' 行 ' + x + ' 列表格'
                  }
                  data-fill={grid && y <= Math.ceil(grid / 8) && x <= ((grid - 1) % 8) + 1 ? true : undefined}
                  onPointerEnter={() => highlight(i + 1)}
                  onFocus={() => highlight(i + 1)}
                  onClick={() => commit((root) => insertRichTable(root, y, x))}
                >
                  <span />
                </button>
              )
            })}
          </div>
          <small>{editorText('首行为表头，点入单元格可增删行列')}</small>
        </>
      )
    if (panel === 'find')
      return (
        <>
          <div className="yrt-row">
            <strong>{editorText('查找与替换')}</strong>
            <small role="status">
              {total ? hit + 1 : 0} / {total}
            </small>
            <button type="button" aria-label={editorText('关闭查找')} onClick={() => dismiss()}>
              <X size={16} />
            </button>
          </div>
          <div className="yrt-row">
            <input
              aria-label={editorText('查找内容')}
              placeholder={editorText('输入关键词')}
              value={term}
              maxLength={128}
              onChange={(e) => {
                search(e.currentTarget.value)
                find(e.currentTarget.value, 0)
              }}
            />
            <button
              type="button"
              aria-label={editorText('上一处')}
              disabled={!total}
              onClick={() => find(term, hit - 1)}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              aria-label={editorText('下一处')}
              disabled={!total}
              onClick={() => find(term, hit + 1)}
            >
              <ArrowDown size={16} />
            </button>
          </div>
          <input
            aria-label={editorText('替换为')}
            placeholder={editorText('替换为')}
            value={substitute}
            maxLength={512}
            onChange={(e) => replace(e.currentTarget.value)}
          />
          <div className="yrt-row">
            <button
              type="button"
              className="yrt-secondary"
              disabled={!total}
              onClick={() => replaceMatch(false)}
            >
              {editorText('替换当前')}
            </button>
            <button
              type="button"
              className="yrt-primary"
              disabled={!total}
              onClick={() => replaceMatch(true)}
            >
              {editorText('全部替换')}
            </button>
          </div>
        </>
      )
    const link = panel === 'link'
    return (
      <>
        <strong>{link ? editorText('编辑链接') : editorText('插入图片')}</strong>
        {link ? (
          <label>
            {editorText('链接地址')}
            <input
              type="url"
              aria-label={editorText('链接地址')}
              data-first
              value={address}
              placeholder="https://"
              onChange={(e) => url(e.currentTarget.value)}
            />
          </label>
        ) : (
          <label className="yrt-file">
            {source ? (
              <img src={source} alt={editorText('图片预览')} />
            ) : (
              <>
                <ImagePlus size={24} />
                {editorText('选择本地图片')}
                <small>{editorText('PNG、JPEG、WebP 或 GIF · 2 MB 内')}</small>
              </>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              aria-label={editorText('选择本地图片')}
              onChange={(e) => {
                const file = e.currentTarget.files?.[0]
                if (file) imageFile(file)
                e.currentTarget.value = ''
              }}
            />
          </label>
        )}
        <label>
          {link ? editorText('显示文字') : editorText('图片说明')}
          <input
            aria-label={link ? editorText('显示文字') : editorText('图片说明')}
            placeholder={link ? editorText('链接显示名称') : editorText('用于替代文本')}
            value={caption}
            onChange={(e) => describe(e.currentTarget.value)}
          />
        </label>
        <div className="yrt-row">
          {link && pressed.includes('link') && (
            <button type="button" aria-label={editorText('取消链接')} onClick={() => command('unlink')}>
              <Link2Off size={16} />
            </button>
          )}
          <button type="button" className="yrt-secondary" onClick={() => dismiss()}>
            {editorText('取消')}
          </button>
          <button
            type="button"
            className="yrt-primary"
            disabled={!link && !source}
            onClick={() => {
              if (link) saveLink()
              else if (allowImages && source) commit((root) => insertRichImage(root, source, caption))
            }}
          >
            {link ? editorText('应用链接') : editorText('确认插入')}
          </button>
        </div>
      </>
    )
  }
  return (
    <div
      className={['yuani-rich', className].filter(Boolean).join(' ')}
      ref={frame}
      style={style}
      data-view={view}
      data-expanded={full || undefined}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      data-compact={toolbar === 'compact' || undefined}
      onKeyDown={handleKeys}
    >
      <input ref={field} type="hidden" form={form} name={name} value={html} disabled={disabled} />
      {hasTools && view === 'preview' && (
        <div className="yuani-rich-bar yrt-preview-title">
          <strong>{editorText('只读预览')}</strong>
          <span>{editorText('仅显示支持的格式')}</span>
        </div>
      )}
      {view === 'source' && (
        <CodeEditor
          ref={sourceEditor}
          className="yrt-source"
          language="html"
          showViewSwitch={false}
          value={draft ?? html}
          height={height}
          onChange={changeSource}
          disabled={disabled}
          aria-label={label + (english ? ' HTML source' : ' HTML 源码')}
          aria-invalid={invalid}
          placeholder={editorText('输入 HTML 源码…')}
        />
      )}
      {hasTools && view === 'edit' && (
        <div
          className="yuani-rich-bar"
          ref={bar}
          role="toolbar"
          aria-label={editorText('文字格式')}
          onKeyDown={(e) => {
            const change = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
            if (!change && e.key !== 'Home' && e.key !== 'End') return
            e.preventDefault()
            const buttons = bar.current!.querySelectorAll<HTMLButtonElement>('button')
            const pos = change
              ? (sequence.length + tabStop + change) % sequence.length
              : e.key === 'Home'
                ? 0
                : sequence.length - 1
            buttons[pos]?.focus()
          }}
        >
          {groups.map((g) => (
            <div key={g[0]} className="yrt-cluster">
              {g.map((k) => tool(k))}
            </div>
          ))}
          <div className="yrt-extra">{tool('more')}</div>
        </div>
      )}
      <span id={help} hidden>
        {disabled
          ? editorText('编辑器已禁用。')
          : readOnly
            ? editorText('只读，可以选择和复制正文。')
            : hasTools
              ? editorText('支持 Ctrl 或 Command 加 B 加粗，K 插入链接，F 查找替换。粘贴文字使用纯文本。')
              : editorText('粘贴文字使用纯文本。')}
      </span>
      <div
        id={id}
        ref={editor}
        className="yuani-rich-paper"
        hidden={view === 'source'}
        role={view === 'preview' ? 'region' : 'textbox'}
        aria-label={label}
        aria-multiline={view === 'preview' ? undefined : true}
        aria-placeholder={placeholder}
        aria-disabled={disabled}
        aria-readonly={view === 'preview' ? undefined : readOnly}
        aria-invalid={invalid}
        aria-describedby={[help, description].filter(Boolean).join(' ')}
        tabIndex={disabled ? -1 : 0}
        contentEditable={!locked}
        suppressContentEditableWarning
        style={{ height: Number.isFinite(height) ? Math.max(80, height) : 156 }}
        data-empty={empty(html) || undefined}
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={initial}
        onInput={(event) =>
          publish(
            (event.nativeEvent as InputEvent | undefined)?.inputType ??
              (event as unknown as InputEvent).inputType ??
              '',
          )
        }
        onCompositionStart={() => {
          composing.current = true
        }}
        onCompositionEnd={() => {
          composing.current = false
          publish()
        }}
        onPointerDown={() => undoStack.current.separate()}
        onKeyDown={(e) => {
          if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') undoStack.current.separate()
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onPaste={(e) => {
          e.preventDefault()
          if (locked) return
          const file = e.clipboardData.files?.[0]
          if (file && allowImages && file.type.startsWith('image/')) {
            present('image')
            imageFile(file)
            return
          }
          const text = e.clipboardData.getData('text/plain')
          if (text.length + rendered.current.length > richHtmlLimit || exceedsRichBudget(text)) {
            warn(richLimitMessage)
            return
          }
          if (text) command('insertText', text)
        }}
      />
      {(showCount || hasTools) && (
        <div className="yrt-status">
          {views && <EditorViews kind="rich" view={view} change={changeView} disabled={disabled} />}
          {showCount && (
            <span>
              {characters.toLocaleString(english ? 'en' : 'zh-CN')}{' '}
              {english ? (characters === 1 ? 'char' : 'chars') : '字'}
            </span>
          )}
          {hasTools && (
            <div>
              {view === 'edit' && (
                <Tooltip content={editorText('查找替换 · Ctrl / ⌘ F')} disabled={disabled || !!panel}>
                  <button
                    type="button"
                    aria-label={editorText('查找替换')}
                    disabled={disabled}
                    onClick={(e) => present('find', e.currentTarget)}
                  >
                    <Search size={15} />
                  </button>
                </Tooltip>
              )}
              <Tooltip
                content={full ? editorText('退出全屏') : editorText('全屏编辑')}
                disabled={disabled || full || touch || !!panel}
              >
                <button
                  type="button"
                  aria-label={full ? editorText('退出全屏') : editorText('全屏编辑')}
                  disabled={disabled}
                  onPointerDown={(e) => {
                    // Hybrid laptops can also send touch events while the primary pointer is a mouse.
                    // Do not open a top-layer tooltip in the same gesture as native fullscreen.
                    if (e.pointerType === 'touch') e.stopPropagation()
                  }}
                  onClick={toggleFull}
                >
                  {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      )}
      {panel && !locked && (
        <div
          className="yrt-popup"
          id={panelId}
          key={panel}
          ref={popup}
          role="dialog"
          aria-label={panel === 'find' ? editorText('查找替换') : editorText(labels[panel][0] as string)}
          data-panel={panel}
          popover="manual"
        >
          {dialog()}
          {error && (
            <small className="yrt-error" role="alert">
              {editorText(error)}
            </small>
          )}
        </div>
      )}
      {error && !panel && (
        <small className="yrt-error" role="alert">
          {editorText(error)}
        </small>
      )}
    </div>
  )
}
