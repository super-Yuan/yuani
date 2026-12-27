import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Braces, Check, Copy, ArrowUpRight, Columns2, Cpu, List, Search, X } from 'lucide-react'
import { Button, Input } from './Elements.tsx'

type SetupProps = {
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

export type PromptTemplateProps = SetupProps & {
  template?: string
  defaultTemplate?: string
  onTemplateChange?: (template: string) => void
  values?: Record<string, string>
  defaultValues?: Record<string, string>
  onValuesChange?: (values: Record<string, string>) => void
  onApply?: (text: string, values: Record<string, string>) => void
  applyLabel?: string
  readOnly?: boolean
}

// Parse the template exactly once. Values are literal text, never expressions
// or more templates. Bound expansion on inputs from imported records.
function renderPrompt(template: string, values: Record<string, string>) {
  const variables = new Map<string, string>()
  const parts: { text: string; field?: string }[] = []
  let error = '',
    offset = 0,
    size = 0
  if (!template.trim()) error = '请先填写提示词模板。'
  while (offset < template.length && !error) {
    const start = template.indexOf('{{', offset)
    if (start < 0) {
      size += template.length - offset
      parts.push({ text: template.slice(offset) })
      break
    }
    if (start > offset) {
      size += start - offset
      parts.push({ text: template.slice(offset, start) })
    }
    const end = template.indexOf('}}', start + 2)
    if (end < 0) {
      error = '变量缺少结尾的双花括号。'
      break
    }
    const field = template.slice(start + 2, end).trim()
    if (!/^[\p{L}\p{N}_][\p{L}\p{N}_. -]{0,47}$/u.test(field)) {
      error = '请用双花括号包裹变量名，例如 {{客户名称}}。名称最长 48 个字符。'
      break
    }
    const text = Object.hasOwn(values, field) && typeof values[field] === 'string' ? values[field] : ''
    variables.set(field, text)
    if (variables.size > 32) {
      error = '最多支持 32 个不同变量。'
      break
    }
    size += text.length
    if (size > 64000 || parts.length > 2048) {
      error = '提示词过长，请精简模板或变量内容。'
      break
    }
    parts.push({ field, text })
    offset = end + 2
  }
  if (size > 64000) error = '提示词过长，请精简模板或变量内容。'
  const entries = [...variables].slice(0, 32)
  const missing = entries.filter(([, value]) => !value.trim())
  return { error, parts, entries, missing }
}

export function PromptTemplate({
  template,
  defaultTemplate = '',
  onTemplateChange,
  values,
  defaultValues = {},
  onValuesChange,
  onApply,
  applyLabel = '应用提示词',
  disabled,
  readOnly,
  className,
  style,
  'aria-label': label = '提示词模板',
}: PromptTemplateProps) {
  const uid = useId()
  const root = useRef<HTMLDivElement>(null)
  const [local, edit] = useState(defaultTemplate)
  const [fields, setFields] = useState(defaultValues)
  const [touched, mark] = useState<string[]>([])
  const [tried, attempt] = useState(false)
  const [feedback, report] = useState<{ text: string; status: 'copied' | 'failed' }>()
  const [blurred, leave] = useState(false)
  const raw = template ?? local
  const current = values ?? fields
  const { entries, error, parts, missing } = renderPrompt(raw, current)
  const text = error || missing.length ? '' : parts.map((p) => p.text).join('')
  const state = feedback?.text === text ? feedback.status : undefined
  const showError = error && (blurred || tried || readOnly)
  function submit(copy: boolean) {
    if (disabled) return
    attempt(true)
    if (!text) {
      const area = root.current
      const target = error
        ? area?.querySelector('textarea')
        : area?.querySelectorAll<HTMLTextAreaElement>('.yas-fields textarea')[entries.indexOf(missing[0])]
      target?.focus()
      return
    }
    if (!copy) {
      onApply?.(text, Object.fromEntries(entries))
      return
    }
    void (async () => {
      try {
        await navigator.clipboard.writeText(text)
        report({ text, status: 'copied' })
      } catch {
        report({ text, status: 'failed' })
      }
    })()
  }
  return (
    <div
      className={['yuani-prompt-template', className].filter(Boolean).join(' ')}
      ref={root}
      style={style}
      role="group"
      aria-label={label}
    >
      <div className="yas-heading">
        <label htmlFor={uid}>
          <Braces aria-hidden size={16} />
          {label}
        </label>
        {entries.length > 0 && (
          <span>
            {entries.length - missing.length} / {entries.length} 已填写
          </span>
        )}
      </div>
      <Input
        mode="textarea"
        autoSize
        maxRows={7}
        id={uid}
        value={raw}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={showError ? true : undefined}
        aria-describedby={uid + '-note'}
        placeholder="示例：为 {{客户}} 撰写一段 {{主题}} 的回访话术。"
        onBlur={() => leave(true)}
        onChange={(next) => {
          if (template === undefined) edit(next)
          report(undefined)
          onTemplateChange?.(next)
        }}
      />
      <div
        className="yas-note"
        id={uid + '-note'}
        role={showError ? 'alert' : undefined}
        data-yuani-ai={readOnly && !showError ? 'lock' : undefined}
      >
        {showError
          ? error
          : readOnly
            ? '模板已锁定' + (entries.length ? '，可填写下方变量。' : '。')
            : '用 {{变量名}} 插入字段，同名变量只需填写一次。'}
      </div>
      {entries.length > 0 && (
        <div className="yas-fields">
          {entries.map(([name, value], index) => {
            const invalid = !value.trim() && (tried || touched.includes(name))
            const id = uid + '-' + index
            return (
              <div key={name}>
                <label htmlFor={id}>{name}</label>
                <Input
                  mode="textarea"
                  id={id}
                  value={value}
                  rows={1}
                  maxRows={5}
                  autoSize
                  disabled={disabled}
                  aria-required="true"
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? id + '-error' : undefined}
                  placeholder={'填写' + name}
                  onBlur={() => mark((prev) => (prev.includes(name) ? prev : [...prev, name]))}
                  onChange={(value) => {
                    const next = { ...current, [name]: value }
                    if (values === undefined) setFields(next)
                    report(undefined)
                    onValuesChange?.(next)
                  }}
                />
                {invalid && (
                  <span className="yas-error" id={id + '-error'}>
                    请填写{name}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
      <div className="yas-result" data-yuani-ai={text && entries.length ? 'link' : undefined}>
        <div className="yas-heading">
          <strong>提示词预览</strong>
          <span>{text ? text.length + ' 字' : error ? '待完善' : '还差 ' + missing.length + ' 项'}</span>
        </div>
        <div className="yas-preview" tabIndex={0} role="region" aria-label="提示词预览">
          {error
            ? '完善模板后即可预览。'
            : parts.map((p, i) =>
                p.field ? (
                  <mark key={i} data-empty={!p.text.trim() ? 'yes' : undefined}>
                    {p.text.trim() ? p.text : '{{' + p.field + '}}'}
                  </mark>
                ) : (
                  p.text
                ),
              )}
        </div>
      </div>
      {state === 'failed' && (
        <span role="alert" className="yas-error">
          未能访问剪贴板，请在预览区手动复制。
        </span>
      )}
      <div className="yas-actions">
        <Button disabled={disabled} variant="secondary" onClick={() => submit(true)}>
          {state === 'copied' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          <span aria-live="polite">{state === 'copied' ? '已复制' : '复制'}</span>
        </Button>
        {onApply && (
          <Button disabled={disabled} onClick={() => submit(false)}>
            {applyLabel}
            <ArrowUpRight size={15} aria-hidden />
          </Button>
        )}
      </div>
    </div>
  )
}

export type ModelOption = {
  id: string
  name: string
  provider?: string
  description?: string
  capabilities?: readonly string[]
  status?: 'available' | 'busy' | 'offline'
  disabled?: boolean
  contextTokens?: number
  context?: string
  price?: string
}
export type ModelPickerProps = SetupProps & {
  items: readonly ModelOption[]
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
  searchable?: boolean
  compare?: boolean
  filterable?: boolean
}
function contextText(item: ModelOption) {
  const n = item.contextTokens
  return n !== undefined && Number.isFinite(n) && n >= 0
    ? Math.floor(n).toLocaleString('zh-CN') + ' tokens'
    : item.context
}
function modelStatus(item: ModelOption) {
  if (item.status === 'offline') return '离线'
  if (item.status === 'busy') return '繁忙'
  return item.disabled ? '不可用' : '可用'
}
function blocked(item: ModelOption) {
  return item.disabled || item.status === 'offline' || item.status === 'busy'
}
export function ModelPicker({
  items,
  selectedId,
  defaultSelectedId,
  onSelect,
  searchable = true,
  compare = true,
  filterable = false,
  disabled,
  className,
  style,
  'aria-label': label = '模型选择器',
}: ModelPickerProps) {
  const root = useRef<HTMLDivElement>(null)
  const [choice, choose] = useState(defaultSelectedId)
  const [query, search] = useState('')
  const [comparing, show] = useState(false)
  const [limit, more] = useState(8)
  const table = compare && comparing
  const active = selectedId ?? choice
  const selected = items.find((item) => item.id === active)
  const keywords = searchable ? query.toLowerCase().trim().split(/\s+/) : []
  const [requested, filter] = useState<string[]>([])
  const [available, toggle] = useState(false)
  const options = [...new Set(items.flatMap((item) => item.capabilities ?? []))]
  const activeFilters = filterable ? requested.filter((tag) => options.includes(tag)) : []
  const filtered = items.filter((item) => {
    if (filterable && available && blocked(item)) return false
    if (!activeFilters.every((tag) => item.capabilities?.includes(tag))) return false
    const line = [
      item.name,
      item.id,
      item.provider,
      item.description,
      contextText(item),
      item.price,
      ...(item.capabilities ?? []),
    ]
      .join(' ')
      .toLowerCase()
    return keywords.every((word) => line.includes(word))
  })
  const results = filtered.slice(0, limit)
  const providers = new Map<string, ModelOption[]>()
  for (const item of results) {
    const group = item.provider || '其他模型'
    if (!providers.has(group)) providers.set(group, [])
    providers.get(group)!.push(item)
  }
  function clear() {
    search('')
    more(8)
    root.current?.querySelector('input')?.focus()
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const fromSearch = target.matches('input')
    if (fromSearch && event.key === 'Escape' && query) {
      event.preventDefault()
      event.stopPropagation()
      clear()
      return
    }
    if (fromSearch ? event.key !== 'ArrowDown' : !target.matches('[data-model]')) return
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-model]:enabled'),
    )
    if (!options.length) return
    const current = options.indexOf(target as HTMLButtonElement)
    let next = 0
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % options.length
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
      next = (current + options.length - 1) % options.length
    else if (event.key === 'End') next = options.length - 1
    else if (event.key !== 'Home') return
    event.preventDefault()
    options[next].focus()
  }
  function selectModel(item: ModelOption) {
    if (disabled || blocked(item)) return
    if (selectedId === undefined) choose(item.id)
    onSelect?.(item.id)
  }
  function status(item: ModelOption) {
    return (
      <span
        className="yas-state"
        data-tone={blocked(item) ? (item.status === 'busy' ? 'waiting' : 'muted') : 'ok'}
      >
        {modelStatus(item)}
      </span>
    )
  }
  function option(item: ModelOption, compact = false) {
    const chosen = active === item.id
    return (
      <button
        key={item.id}
        type="button"
        data-model={item.id}
        data-yuani-ai={chosen && !blocked(item) ? 'link' : undefined}
        aria-pressed={chosen}
        className={compact ? 'yas-option yas-pick' : 'yas-option'}
        disabled={disabled || blocked(item)}
        onClick={() => selectModel(item)}
        aria-label={compact ? '选择' + item.name : undefined}
      >
        {compact ? (
          <span>{chosen ? '已选择' : '选择'}</span>
        ) : (
          <>
            <span className="yas-icon" aria-hidden>
              {chosen ? <Check key="selected" size={17} /> : <Cpu key="model" size={17} />}
            </span>
            <span className="yas-spec">
              <span className="yas-name">
                <strong>{item.name}</strong>
                {status(item)}
              </span>
              {item.description && <span className="yas-description">{item.description}</span>}
              {((item.capabilities?.length ?? 0) > 0 || contextText(item) || item.price) && (
                <span className="yas-tags">
                  {contextText(item) && <span>{contextText(item)} 上下文</span>}
                  {item.price && <span>{item.price}</span>}
                  {item.capabilities?.map((feature, i) => (
                    <span key={i}>{feature}</span>
                  ))}
                </span>
              )}
            </span>
          </>
        )}
      </button>
    )
  }
  return (
    <div
      ref={root}
      className={['yuani-model-picker', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      onKeyDown={navigate}
    >
      {(searchable || compare) && (
        <div className="yas-controls">
          {searchable && (
            <div className="yas-search">
              <Search aria-hidden size={16} />
              <input
                aria-label="搜索模型"
                value={query}
                disabled={disabled}
                placeholder="搜索模型、厂商或能力"
                onChange={(e) => {
                  search(e.currentTarget.value)
                  more(8)
                }}
              />
              {query && (
                <button aria-label="清空搜索" type="button" onClick={clear} disabled={disabled}>
                  <X size={15} aria-hidden />
                </button>
              )}
            </div>
          )}
          {compare && (
            <Button
              variant="secondary"
              onClick={() => show(!comparing)}
              disabled={disabled}
              aria-pressed={table}
              aria-label="对比模型"
            >
              {table ? <List size={15} aria-hidden /> : <Columns2 size={15} aria-hidden />}
              {table ? '列表' : '对比'}
            </Button>
          )}
        </div>
      )}
      {filterable && (
        <div className="yas-filters" role="group" aria-label="筛选模型">
          <button
            type="button"
            disabled={disabled}
            aria-pressed={available}
            onClick={() => {
              toggle(!available)
              more(8)
            }}
          >
            仅可用
          </button>
          {options.map((tag) => (
            <button
              type="button"
              disabled={disabled}
              aria-pressed={activeFilters.includes(tag)}
              key={tag}
              onClick={() => {
                filter(
                  activeFilters.includes(tag)
                    ? activeFilters.filter((v) => v !== tag)
                    : [...activeFilters, tag],
                )
                more(8)
              }}
            >
              {tag}
            </button>
          ))}
          {(!!activeFilters.length || available) && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                filter([])
                toggle(false)
                more(8)
              }}
            >
              清空筛选
            </button>
          )}
        </div>
      )}
      <div className="yas-heading" role="status">
        <span>{filtered.length} 个模型</span>
        {selected && (
          <span>
            已选 {selected.name}
            {blocked(selected) ? ' · ' + modelStatus(selected) : ''}
          </span>
        )}
      </div>
      {results.length === 0 ? (
        <div className="yas-empty">
          {items.length ? '没有匹配的模型' : '暂无模型'}
          {searchable && !!query && (
            <Button variant="secondary" disabled={disabled} onClick={clear}>
              重置搜索
            </Button>
          )}
        </div>
      ) : table ? (
        <div className="yas-matrix" tabIndex={0} role="region" aria-label="模型对比">
          <table>
            <thead>
              <tr>
                <th scope="col">模型</th>
                {results.map((item) => (
                  <th key={item.id} scope="col">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">提供方</th>
                {results.map((item) => (
                  <td key={item.id}>{item.provider || '—'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">状态</th>
                {results.map((item) => (
                  <td key={item.id}>{status(item)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">能力</th>
                {results.map((item) => (
                  <td key={item.id}>{item.capabilities?.join('、') || '—'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">上下文</th>
                {results.map((item) => (
                  <td key={item.id}>{contextText(item) || '—'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">费用</th>
                {results.map((item) => (
                  <td key={item.id}>{item.price || '—'}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">选用</th>
                {results.map((item) => (
                  <td key={item.id}>{option(item, true)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="yas-options">
          {[...providers].map(([provider, items]) => (
            <div className="yas-group" key={provider} role="group" aria-label={provider}>
              <strong>{provider}</strong>
              {items.map((item) => option(item))}
            </div>
          ))}
        </div>
      )}
      {filtered.length > limit && (
        <Button variant="secondary" disabled={disabled} onClick={() => more(limit + 8)}>
          显示更多（剩余 {filtered.length - limit}）
        </Button>
      )}
    </div>
  )
}
