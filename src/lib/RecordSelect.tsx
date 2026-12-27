import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { Dialog } from './Overlay.tsx'
import { anchorPopover } from './popover.ts'

export type RecordOption = {
  value: string
  label: string
  disabled?: boolean
  fields?: Readonly<Record<string, string | number>>
}
export type RecordSelectColumn = { key: string; title: string }
type Choice<T> = { value?: T; defaultValue?: T; onChange?: (next: T) => void }
export type RecordSelectProps = ({ mode: 'table' } | { mode: 'dialog' }) &
  (
    | ({
        multiple?: false
      } & Choice<string>)
    | ({ multiple: true } & Omit<Choice<readonly string[]>, 'onChange'> & {
          onChange?: (next: string[]) => void
        })
  ) & {
    options: readonly RecordOption[]
    columns?: readonly RecordSelectColumn[]
    pageSize?: number
    allowCreate?: boolean
    onCreate?: (option: RecordOption) => void
    id?: string
    name?: string
    placeholder?: string
    disabled?: boolean
    style?: CSSProperties
    className?: string
    'aria-label'?: string
    'aria-labelledby'?: string
    'aria-describedby'?: string
  }
function list(v?: string | readonly string[]) {
  return typeof v === 'string' ? (v ? [v] : []) : (v ?? [])
}
export function RecordSelect(props: RecordSelectProps) {
  const { mode, multiple, options, columns = [], name, disabled, placeholder = '请选择', allowCreate } = props
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(list(props.defaultValue))
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<readonly string[]>([])
  const [added, setAdded] = useState<RecordOption[]>([])
  const [pending, setPending] = useState<RecordOption[]>([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const selected = props.value === undefined ? local : list(props.value)
  const dialog = mode === 'dialog'
  const confirm = dialog || multiple
  const rows = [
    ...options,
    ...added.filter((o) => !options.some((item) => item.value === o.value)),
    ...pending,
  ]
  const text = query.trim()
  const keyword = text.toLocaleLowerCase()
  const matches = keyword
    ? rows.filter((o) =>
        [o.label, o.value, ...Object.values(o.fields ?? {})].some((v) =>
          String(v).toLocaleLowerCase().includes(keyword),
        ),
      )
    : rows
  const canCreate =
    allowCreate &&
    !!text &&
    !rows.some((o) => [o.value, o.label].some((s) => s.trim().toLocaleLowerCase() === keyword))
  const size = Math.max(1, Math.floor(props.pageSize || 5))
  const count = Math.max(1, Math.ceil(matches.length / size))
  const index = Math.min(page, count - 1)
  const visible = matches.slice(index * size, index * size + size)
  const available = visible.filter((o) => !o.disabled).map((o) => o.value)
  const checked = available.length > 0 && available.every((v) => draft.includes(v))
  const title = props['aria-label'] || placeholder
  const summary = selected.map((v) => rows.find((o) => o.value === v)?.label ?? v)
  function show() {
    setQuery('')
    setPending([])
    setDraft(selected)
    setPage(Math.max(0, Math.floor(rows.findIndex((o) => selected.includes(o.value)) / size)))
    setOpen(true)
  }
  function close() {
    setOpen(false)
    if (!dialog) trigger.current?.focus({ preventScroll: true })
  }
  function commit(values: readonly string[], created = pending) {
    const additions = created.filter((o) => values.includes(o.value))
    if (additions.length) {
      setAdded([...added, ...additions])
      setPending([])
      additions.forEach((o) => props.onCreate?.(o))
    }
    if (props.value === undefined) setLocal(values)
    if (props.multiple) props.onChange?.([...values])
    else props.onChange?.(values[0] ?? '')
    close()
  }
  function choose(value: string, created?: RecordOption) {
    const next = multiple
      ? draft.includes(value)
        ? draft.filter((v) => v !== value)
        : [...draft, value]
      : [value]
    if (!confirm) {
      commit(next, created ? [created] : [])
      return
    }
    setDraft(next)
    if (created) {
      setPending([...pending, created])
      setQuery('')
      setPage(Math.floor(rows.length / size))
      search.current?.focus()
    }
  }
  useLayoutEffect(() => {
    if (disabled && open) setOpen(false)
    const el = panel.current
    if (!el || dialog) return
    if (!open) {
      if (el.hidePopover && el.matches(':popover-open')) el.hidePopover()
      return
    }
    const stop = anchorPopover(trigger.current!, el, () => setOpen(false), {
      width: Math.max(trigger.current!.offsetWidth, columns.length ? 470 : 336),
      minHeight: 312,
      maxHeight: 460,
    })
    search.current?.focus({ preventScroll: true })
    return stop
  }, [open, dialog, disabled])
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape' && !dialog) {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    const buttons = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-record]:enabled'),
    )
    const pos = buttons.indexOf(e.target as HTMLButtonElement)
    if (pos < 0 && e.target !== search.current) return
    if (e.key === 'Enter' && e.target === search.current) {
      e.preventDefault()
      buttons[0]?.click()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (pos === 0 && e.key === 'ArrowUp') search.current?.focus()
    else
      buttons[
        e.key === 'ArrowDown' ? (pos + 1) % buttons.length : pos < 0 ? buttons.length - 1 : pos - 1
      ]?.focus()
  }
  const content = (
    <div className="yuani-record-content" onKeyDown={navigate}>
      <label className="yuani-record-search">
        <Search size={16} aria-hidden />
        <input
          ref={search}
          placeholder={allowCreate ? '搜索或创建选项' : '搜索名称、编号或字段'}
          aria-label="搜索选项"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
        />
      </label>
      {canCreate && (
        <button
          type="button"
          data-record=""
          className="yuani-record-add"
          onClick={() => choose(text, { label: text, value: text })}
        >
          <Plus size={15} aria-hidden />
          创建「{text}」
        </button>
      )}
      <div className="yuani-record-scroll" key={index}>
        <table aria-label={title}>
          <thead>
            <tr>
              <th>名称</th>
              {columns.map((c) => (
                <th key={c.key}>{c.title}</th>
              ))}
              <th aria-label="选中状态" />
            </tr>
          </thead>
          <tbody>
            {visible.map((o) => (
              <tr
                key={o.value}
                data-chosen={draft.includes(o.value) || undefined}
                aria-disabled={o.disabled || undefined}
                onClick={() => {
                  if (!o.disabled) choose(o.value)
                }}
              >
                <td>
                  <button
                    type="button"
                    data-record=""
                    aria-pressed={draft.includes(o.value)}
                    disabled={o.disabled}
                  >
                    {o.label}
                  </button>
                </td>
                {columns.map((c) => (
                  <td key={c.key}>{o.fields?.[c.key] ?? '—'}</td>
                ))}
                <td>{draft.includes(o.value) && <Check size={16} aria-hidden />}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <span className="yuani-suggest-status" role="status">
            {canCreate ? '可将输入内容添加到列表' : '无匹配记录'}
          </span>
        )}
      </div>
      <div className="yuani-record-actions">
        {multiple ? (
          <button
            type="button"
            disabled={!available.length}
            onClick={() =>
              setDraft(
                checked
                  ? draft.filter((v) => !available.includes(v))
                  : [...new Set([...draft, ...available])],
              )
            }
          >
            {checked ? '取消本页' : '全选本页'}
          </button>
        ) : (
          <span>共 {matches.length} 条</span>
        )}
        <button type="button" aria-label="上一页" disabled={!index} onClick={() => setPage(index - 1)}>
          <ChevronLeft size={16} />
        </button>
        <span aria-live="polite">
          {index + 1} / {count}
        </span>
        <button
          type="button"
          aria-label="下一页"
          disabled={index + 1 >= count}
          onClick={() => setPage(index + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {confirm && (
        <div className="yuani-record-actions">
          <span aria-live="polite">已选 {draft.length} 项</span>
          <button type="button" onClick={close}>
            取消
          </button>
          <button
            type="button"
            data-primary=""
            disabled={!multiple && !draft.length}
            onClick={() => commit(draft)}
          >
            确认
          </button>
        </div>
      )}
    </div>
  )
  return (
    <div className={['yuani-record-select', props.className].filter(Boolean).join(' ')} style={props.style}>
      <button
        type="button"
        ref={trigger}
        id={props.id}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialog ? undefined : uid}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            show()
          }
        }}
      >
        <span data-empty={!summary.length || undefined}>{summary.slice(0, 2).join('、') || placeholder}</span>
        {summary.length > 2 && <small>+{summary.length - 2}</small>}
        <ChevronDown size={16} aria-hidden />
      </button>
      {name && selected.map((v) => <input key={v} type="hidden" name={name} disabled={disabled} value={v} />)}
      {dialog ? (
        <Dialog title={title} initialFocus={search} open={open} onOpenChange={setOpen}>
          {content}
        </Dialog>
      ) : (
        <div
          role="dialog"
          aria-label={title}
          id={uid}
          popover="manual"
          ref={panel}
          data-open={open || undefined}
          className="yuani-record-panel"
        >
          {content}
        </div>
      )}
    </div>
  )
}
