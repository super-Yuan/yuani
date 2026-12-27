import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Check, ChevronDown, Database, Eye, FileText, Globe, Layers, Search, Table2, X } from 'lucide-react'
import { Button } from './Elements.tsx'

type MemoryProps = {
  className?: string
  style?: CSSProperties
  disabled?: boolean
  'aria-label'?: string
}

const sourceLabels = { file: '文件', web: '网页', database: '数据库', selection: '表格选中记录' }
type SourceType = keyof typeof sourceLabels
export type ContextItem = {
  source?: SourceType
  sourceName?: string
  id: string
  title: string
  description?: string
  group?: string
  tokens?: number
  disabled?: boolean
}

export type ContextPickerProps = MemoryProps & {
  items: readonly ContextItem[]
  selectedIds?: readonly string[]
  defaultSelectedIds?: readonly string[]
  onChange?: (ids: string[]) => void
  onPreview?: (id: string) => void
  searchable?: boolean
  max?: number
  maxTokens?: number
}

function count(value: number | undefined) {
  return value !== undefined && Number.isFinite(value) && value >= 0 ? Math.floor(value) : undefined
}
function numberLabel(value: number) {
  return value.toLocaleString('zh-CN')
}

export function ContextPicker({
  items,
  selectedIds,
  defaultSelectedIds = [],
  onChange,
  onPreview,
  searchable = true,
  max,
  maxTokens,
  className,
  style,
  disabled,
  'aria-label': label = '上下文选择',
}: ContextPickerProps) {
  const root = useRef<HTMLDivElement>(null)
  const [local, choose] = useState<readonly string[]>(defaultSelectedIds)
  const [query, search] = useState('')
  const [visible, more] = useState(8)
  const [scope, setScope] = useState<SourceType | ''>('')
  const origins = ([...new Set(items.map((item) => item.source).filter(Boolean))] as SourceType[]).filter(
    (k) => Object.hasOwn(sourceLabels, k),
  )
  const currentSource = scope && origins.includes(scope) ? scope : ''
  const index = new Map(items.map((item) => [item.id, item]))
  const ids = [...new Set(selectedIds ?? local)].filter((id) => index.has(id))
  const active = new Set(ids)
  const total = ids.reduce((sum, id) => sum + (count(index.get(id)?.tokens) ?? 0), 0)
  const budget = count(maxTokens)
  const unknown = budget !== undefined && ids.some((id) => count(index.get(id)?.tokens) === undefined)
  const cap = count(max)
  const words = searchable ? query.toLowerCase().trim().split(/\s+/) : []
  const filtered = items.filter((item) => {
    if (currentSource && item.source !== currentSource) return false
    const text = [
      item.title,
      item.group,
      item.description,
      item.sourceName,
      item.source && sourceLabels[item.source],
    ]
      .join(' ')
      .toLowerCase()
    return words.every((w) => text.includes(w))
  })
  function reason(item: ContextItem) {
    if (active.has(item.id)) return ''
    if (item.disabled) return '不可用'
    if (cap !== undefined && ids.length >= cap) return '已达数量上限'
    if (budget !== undefined) {
      const size = count(item.tokens)
      if (size === undefined || unknown) return '缺少用量'
      if (total + size > budget) return '剩余额度不足'
    }
    return ''
  }
  function commit(next: string[]) {
    if (disabled) return
    if (selectedIds === undefined) choose(next)
    onChange?.(next)
  }
  function toggle(item: ContextItem) {
    if (!reason(item)) commit(active.has(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])
  }
  function focusList() {
    const el = root.current
    if (!el) return
    const target = el.querySelector<HTMLElement>('input, button[data-context-item]:enabled')
    ;(target ?? el).focus({ preventScroll: true })
  }
  function clearQuery() {
    search('')
    more(8)
    focusList()
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const fromSearch = target.matches('input')
    if (fromSearch && event.key === 'Escape' && query) {
      event.preventDefault()
      event.stopPropagation()
      clearQuery()
      return
    }
    if (fromSearch ? event.key !== 'ArrowDown' : !target.matches('[data-context-item]')) return
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-context-item]:enabled'),
    )
    if (!options.length) return
    const i = options.indexOf(target as HTMLButtonElement)
    let next = 0
    if (event.key === 'ArrowDown') next = (i + 1) % options.length
    else if (event.key === 'ArrowUp') next = (i + options.length - 1) % options.length
    else if (event.key === 'End') next = options.length - 1
    else if (event.key !== 'Home') return
    event.preventDefault()
    options[next].focus()
  }
  return (
    <div
      ref={root}
      className={['yuani-context-picker', className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
      style={style}
      tabIndex={-1}
      onKeyDown={navigate}
    >
      {searchable && (
        <div className="yam-search">
          <Search size={16} aria-hidden />
          <input
            aria-label="搜索上下文"
            placeholder="搜索资料、分组或摘要"
            disabled={disabled}
            value={query}
            onChange={(e) => {
              search(e.currentTarget.value)
              more(8)
            }}
          />
          {query && (
            <button
              type="button"
              className="yam-icon"
              aria-label="清空搜索"
              onClick={clearQuery}
              disabled={disabled}
            >
              <X size={15} aria-hidden />
            </button>
          )}
        </div>
      )}
      {origins.length > 0 && (
        <div className="yam-sources" role="group" aria-label="上下文来源">
          <button
            type="button"
            disabled={disabled}
            aria-pressed={!currentSource}
            onClick={() => {
              setScope('')
              more(8)
            }}
          >
            全部 {items.length}
          </button>
          {origins.map((k) => (
            <button
              type="button"
              disabled={disabled}
              key={k}
              aria-pressed={currentSource === k}
              onClick={() => {
                setScope(currentSource === k ? '' : k)
                more(8)
              }}
            >
              {sourceLabels[k]} {items.filter((item) => item.source === k).length}
            </button>
          ))}
        </div>
      )}
      <div className="yam-summary">
        <span role="status">
          已选 {ids.length}
          {cap !== undefined ? ' / ' + cap : ''} 项
          {budget !== undefined &&
            (unknown ? ' · 缺少用量' : ' · ' + numberLabel(total) + ' / ' + numberLabel(budget) + ' tokens')}
        </span>
        {!!ids.length && (
          <button
            type="button"
            className="yam-clear"
            disabled={disabled}
            onClick={() => {
              focusList()
              commit([])
            }}
          >
            全部移除
          </button>
        )}
      </div>
      {!!ids.length && (
        <div className="yam-tags" role="group" aria-label="已选资料">
          {ids.map((id) => {
            const title = index.get(id)!.title
            return (
              <button
                type="button"
                key={id}
                disabled={disabled}
                aria-label={'移除' + title}
                onClick={() => {
                  focusList()
                  commit(ids.filter((key) => key !== id))
                }}
              >
                <span>{title}</span>
                <X size={14} aria-hidden />
              </button>
            )
          })}
        </div>
      )}
      {filtered.length ? (
        <div className="yam-list" role="group" aria-label="可选资料">
          {filtered.slice(0, visible).map((item) => {
            const chosen = active.has(item.id)
            const blocked = reason(item)
            const size = count(item.tokens)
            const details = [
              item.source && sourceLabels[item.source],
              item.sourceName,
              item.group,
              size !== undefined ? numberLabel(size) + ' tokens' : '',
              blocked,
            ].filter(Boolean)
            return (
              <div
                className="yam-row"
                key={item.id}
                data-selected={chosen ? 'yes' : undefined}
                data-yuani-ai={chosen ? 'link' : undefined}
              >
                <button
                  type="button"
                  className="yam-toggle"
                  data-context-item={item.id}
                  disabled={disabled || !!blocked}
                  aria-pressed={chosen}
                  onClick={() => toggle(item)}
                >
                  <span className="yam-file" aria-hidden>
                    {chosen ? (
                      <Check key="yes" size={16} />
                    ) : item.source === 'web' ? (
                      <Globe size={16} />
                    ) : item.source === 'database' ? (
                      <Database size={16} />
                    ) : item.source === 'selection' ? (
                      <Table2 size={16} />
                    ) : (
                      <FileText key="no" size={16} />
                    )}
                  </span>
                  <span className="yam-info">
                    <strong>{item.title}</strong>
                    {item.description && <span className="yam-description">{item.description}</span>}
                    {!!details.length && <small>{details.join(' · ')}</small>}
                  </span>
                </button>
                {onPreview && (
                  <button
                    type="button"
                    className="yam-icon"
                    aria-label={'预览' + item.title}
                    title="预览资料"
                    disabled={disabled || item.disabled}
                    onClick={() => onPreview(item.id)}
                  >
                    <Eye size={16} aria-hidden />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="yam-empty" role="status">
          <Layers aria-hidden size={22} />
          {items.length ? '没有匹配的资料' : '暂无可选资料'}
          {!!items.length && searchable && (
            <Button variant="secondary" disabled={disabled} onClick={clearQuery}>
              重置搜索
            </Button>
          )}
        </div>
      )}
      {visible < filtered.length && (
        <Button disabled={disabled} variant="secondary" onClick={() => more(visible + 8)}>
          显示更多（剩余 {filtered.length - visible}）
        </Button>
      )}
    </div>
  )
}

export type TokenUsageProps = MemoryProps & {
  used?: number
  input?: number
  output?: number
  limit?: number
  cachedInput?: number
  live?: boolean
  budget?: number
  rates?: { input: number; cachedInput: number; output: number }
  cost?: number
  currency?: string
  warningAt?: number
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  onAction?: () => void
  actionLabel?: string
}

function costLabel(cost: number, currency: string) {
  const digits = { minimumFractionDigits: 2, maximumFractionDigits: 8 }
  try {
    return cost.toLocaleString('zh-CN', { ...digits, style: 'currency', currency })
  } catch {
    return cost.toLocaleString('zh-CN', digits) + ' ' + currency
  }
}
export function TokenUsage({
  used,
  input,
  output,
  limit,
  warningAt = 0.8,
  cost,
  cachedInput,
  live,
  budget,
  rates,
  currency = 'CNY',
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  onAction,
  actionLabel = '查看记录',
  className,
  style,
  disabled,
  'aria-label': label = 'Token 用量',
}: TokenUsageProps) {
  const detailId = useId()
  const [open, show] = useState(defaultExpanded)
  const details = expanded ?? open
  const inbound = count(input)
  const outbound = count(output)
  const sum = (inbound ?? 0) + (outbound ?? 0)
  const reported = count(used)
  const total = Math.max(sum, reported ?? 0)
  const cap = count(limit)
  const warning = Number.isFinite(warningAt) && warningAt >= 0 && warningAt <= 1 ? warningAt : 0.8
  const percentage = cap ? Math.floor((total / cap) * 1000) / 10 : undefined
  const notice =
    cap === undefined
      ? ''
      : total > cap
        ? '已超出 ' + numberLabel(total - cap)
        : total === cap
          ? '已用完'
          : total && total / cap >= warning
            ? '接近上限'
            : ''
  const cached = count(cachedInput)
  const mismatch =
    cachedInput !== undefined && (cached === undefined || inbound === undefined || cached > inbound)
  const hits = mismatch ? undefined : cached
  const breakdown =
    rates &&
    !mismatch &&
    [rates.input, rates.cachedInput, rates.output].every((n) => Number.isFinite(n) && n >= 0) &&
    inbound !== undefined &&
    outbound !== undefined
      ? [
          { title: '未命中输入', count: inbound - (hits ?? 0), rate: rates.input },
          { title: '缓存命中', count: hits ?? 0, rate: rates.cachedInput },
          { title: '输出', count: outbound, rate: rates.output },
        ]
      : []
  const estimate =
    breakdown.length && sum === total
      ? breakdown.reduce((n, row) => n + row.rate * row.count, 0) / 1_000_000
      : undefined
  const billed = cost !== undefined && Number.isFinite(cost) && cost >= 0 ? cost : undefined
  const amount = billed ?? (Number.isFinite(estimate) ? estimate : undefined)
  const charge = amount === undefined ? '' : costLabel(amount, currency)
  const money = budget !== undefined && Number.isFinite(budget) && budget >= 0 ? budget : undefined
  const warningText =
    money === undefined || amount === undefined
      ? ''
      : amount > money
        ? '费用超出预算'
        : amount === money
          ? '预算已用完'
          : amount > 0 && amount >= money * warning
            ? '接近费用预算'
            : ''
  const balance = cap === undefined ? undefined : Math.max(0, cap - total)
  const base = Math.max(total, cap ?? 0, 1)
  const segments = [
    {
      name: hits !== undefined ? '未命中输入' : '输入',
      key: 'input',
      amount: inbound === undefined ? undefined : inbound - (hits ?? 0),
    },
    { name: '缓存命中', key: 'cached', amount: hits },
    { name: '输出', key: 'output', amount: outbound },
    {
      name: sum || inbound !== undefined || outbound !== undefined ? '其他' : '已用',
      key: 'other',
      amount: total > sum || (inbound === undefined && outbound === undefined) ? total - sum : undefined,
    },
    { name: '剩余', key: 'rest', amount: balance },
  ].filter((s) => s.amount !== undefined)
  return (
    <div
      className={['yuani-token-usage', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      data-tone={notice ? (total < (cap ?? 0) ? 'warning' : 'danger') : 'normal'}
    >
      <div className="yam-heading">
        <button
          type="button"
          className="yam-details"
          disabled={disabled}
          aria-expanded={details}
          aria-controls={detailId}
          onClick={() => {
            if (expanded === undefined) show(!details)
            onExpandedChange?.(!details)
          }}
        >
          <span>{label}</span>
          {live && <small className="yam-live">实时</small>}
          <ChevronDown size={16} aria-hidden />
        </button>
        <span className="yam-total">
          <strong>{numberLabel(total)}</strong>
          {cap !== undefined && ' / ' + numberLabel(cap)}
          {percentage !== undefined && <small>{percentage}%</small>}
        </span>
      </div>
      <div className="yam-bar" aria-hidden>
        {segments.map((s) => (
          <span key={s.key} data-part={s.key} style={{ width: ((s.amount ?? 0) / base) * 100 + '%' }} />
        ))}
      </div>
      <div className="yam-legend">
        {segments.map((s) => (
          <span key={s.key}>
            <i data-part={s.key} aria-hidden />
            {s.name} {numberLabel(s.amount ?? 0)}
          </span>
        ))}
      </div>
      {(charge || notice) && (
        <div className="yam-summary">
          {notice && (
            <span className="yam-alert" role="status">
              {notice}
            </span>
          )}
          {charge && (
            <span>
              {billed === undefined ? '预估费用' : '费用'} {charge}
            </span>
          )}
        </div>
      )}
      {(hits !== undefined || money !== undefined) && (
        <div className="yam-summary">
          {hits !== undefined && (
            <span>缓存命中率 {inbound ? Number(((hits / inbound) * 100).toFixed(1)) + '%' : '—'}</span>
          )}
          {money !== undefined && (
            <span>
              预算 {costLabel(money, currency)}
              {amount === undefined ? ' · 费用待提供' : ''}
            </span>
          )}
          {warningText && (
            <span
              role="status"
              className="yam-alert"
              data-budget={money !== undefined && amount !== undefined && amount >= money ? 'over' : 'near'}
            >
              {warningText}
            </span>
          )}
        </div>
      )}
      {mismatch && <small role="status">缓存命中量需介于 0 和输入总量之间，未计算缓存费用。</small>}
      <div id={detailId} className="yam-breakdown" aria-hidden={!details}>
        <div>
          <dl>
            {segments.map((s) => (
              <div key={s.key}>
                <dt>{s.name}</dt>
                <dd>
                  {numberLabel(s.amount ?? 0)} tokens
                  {(cap ?? total) > 0 && ' · ' + (((s.amount ?? 0) * 100) / (cap ?? total)).toFixed(1) + '%'}
                </dd>
              </div>
            ))}
            {cap === undefined && (
              <div>
                <dt>比例基准</dt>
                <dd>已用总量</dd>
              </div>
            )}
            {cap !== undefined && (
              <div>
                <dt>提醒阈值</dt>
                <dd>{numberLabel(Math.ceil(cap * warning))} tokens</dd>
              </div>
            )}
            {breakdown.map((row) => (
              <div key={row.title}>
                <dt>{row.title}费用</dt>
                <dd>
                  {numberLabel(row.count)} × {costLabel(row.rate, currency)} / 百万 ={' '}
                  {costLabel((row.count * row.rate) / 1_000_000, currency)}
                </dd>
              </div>
            ))}
          </dl>
          {!!rates && !breakdown.length && <small>请提供完整有效的输入、输出、缓存用量与单价。</small>}
          {!!breakdown.length && sum < total && <small>其他用量缺少单价，仅展示已知分项。</small>}
          {!!breakdown.length && billed !== undefined && (
            <small>分项按单价估算，总费用采用服务端账单。</small>
          )}
          {!!breakdown.length && cached === undefined && <small>未提供缓存数据，输入按未命中计费。</small>}
          {reported !== undefined && reported < sum && (
            <small>分项合计超过传入的用量，已按分项合计展示。</small>
          )}
        </div>
      </div>
      {onAction && (
        <Button variant="secondary" disabled={disabled} onClick={() => onAction()}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
