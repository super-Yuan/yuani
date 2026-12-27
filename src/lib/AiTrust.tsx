import { useState, type CSSProperties } from 'react'
import {
  ShieldCheck,
  ShieldAlert,
  ArrowUpRight,
  Gauge,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

type TrustBase = {
  activeId?: string
  onSelect?: (id: string) => void
  onFilter?: (label: string, ids: string[]) => void
  filter?: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export type ConfidenceItem = { id: string; title: string; score: number | string | null; source?: string }
export type ConfidenceProps = TrustBase & {
  items: readonly ConfidenceItem[]
  scale?: 'percent' | 'ratio'
  threshold?: number
  defaultThreshold?: number
  onThresholdChange?: (threshold: number) => void
}

export type RiskItem = { id: string; title: string; level: string; reason?: string }
export type RiskCheckProps = TrustBase & {
  items: readonly RiskItem[]
  level?: string
  defaultLevel?: string
  onLevelChange?: (level: string) => void
}

export function confidencePercent(
  value: ConfidenceItem['score'],
  scale: ConfidenceProps['scale'] = 'percent',
) {
  const raw = String(value ?? '').trim()
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)\s*[%％]?$/.test(raw)) return null
  const n = Number.parseFloat(raw) * (scale === 'ratio' && !/[%％]$/.test(raw) ? 100 : 1)
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Number(n.toFixed(6)) : null
}
function tone(level: string) {
  const l = level.trim()
  if (/^(高|高风险|严重|危险|阻断|high|critical|失败)$/i.test(l)) return 'danger'
  if (/^(中|中风险|警告|注意|待核对|medium|warning)$/i.test(l)) return 'warning'
  if (/^(低|低风险|通过|无风险|正常|low|safe)$/i.test(l)) return 'success'
  return 'neutral'
}
type TraceRow = {
  id: string
  title: string
  hint?: string
  badge: string
  tone: string
  meter?: number | null
}
function TrustRows({
  rows,
  activeId,
  disabled,
  onSelect,
  empty,
}: Pick<TrustBase, 'activeId' | 'disabled' | 'onSelect'> & { rows: TraceRow[]; empty: string }) {
  const [pager, go] = useState({ anchor: activeId, page: -1 })
  const selected = rows.findIndex((r) => r.id === activeId)
  const pages = Math.ceil(rows.length / 4)
  const page = Math.min(
    pages - 1,
    pager.anchor === activeId && pager.page >= 0 ? pager.page : Math.max(0, Math.floor(selected / 4)),
  )
  if (!rows.length)
    return (
      <p className="ytr-empty" role="status">
        {empty}
      </p>
    )
  return (
    <div className="ytr-rows">
      {rows.slice(page * 4, page * 4 + 4).map((r) => (
        <button
          key={r.id}
          type="button"
          className="ytr-row"
          data-tone={r.tone}
          aria-pressed={activeId === r.id}
          disabled={disabled || !onSelect}
          onClick={() => onSelect?.(r.id)}
        >
          <span>
            <strong>{r.title}</strong>
            {r.hint && <small>{r.hint}</small>}
          </span>
          {r.meter != null && (
            <span aria-hidden="true" className="ytr-meter">
              <i style={{ transform: 'scaleX(' + r.meter / 100 + ')' }} />
            </span>
          )}
          <b>{r.badge}</b>
          {onSelect && <ArrowUpRight size={15} aria-hidden />}
        </button>
      ))}
      {pages > 1 && (
        <div className="ytr-flex ytr-pager">
          <button
            type="button"
            aria-label="上一页"
            disabled={disabled || page === 0}
            onClick={() => go({ anchor: activeId, page: page - 1 })}
          >
            <ChevronLeft size={16} />
          </button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <button
            type="button"
            aria-label="下一页"
            disabled={disabled || page === pages - 1}
            onClick={() => go({ anchor: activeId, page: page + 1 })}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
function TrustFilter({
  label,
  ids,
  filter,
  onFilter,
  disabled,
}: TrustBase & { label: string; ids: string[] }) {
  if (!onFilter) return null
  return (
    <div className="ytr-foot ytr-flex">
      {filter && (
        <button type="button" className="ytr-clear" onClick={() => onFilter('', [])} disabled={disabled}>
          <X size={14} aria-hidden />
          清除筛选 · {filter}
        </button>
      )}
      <button
        type="button"
        className="ytr-apply"
        disabled={disabled || !label || !ids.length || filter === label}
        onClick={() => onFilter(label, ids)}
      >
        {label && filter === label ? '已应用' : '应用筛选'} · {ids.length} 条
      </button>
    </div>
  )
}
export function Confidence({
  items,
  scale = 'percent',
  threshold,
  defaultThreshold = 80,
  onThresholdChange,
  activeId,
  onSelect,
  filter,
  onFilter,
  disabled,
  className = '',
  style,
  'aria-label': label,
}: ConfidenceProps) {
  const [local, set] = useState(defaultThreshold)
  const [view, show] = useState('全部')
  const raw = threshold ?? local
  const limit = Number.isFinite(raw) ? Math.min(100, Math.max(0, Math.round(raw))) : 80
  const locked = disabled || (threshold !== undefined && !onThresholdChange)
  function adjust(delta: number) {
    const next = Math.min(100, Math.max(0, limit + delta))
    if (threshold === undefined) set(next)
    onThresholdChange?.(next)
  }
  const all = items.map((r) => {
    const score = confidencePercent(r.score, scale)
    return {
      id: r.id,
      title: r.title,
      hint: r.source,
      meter: score,
      badge: score === null ? '未评分' : score + '%',
      tone: score === null ? 'neutral' : score < limit ? 'warning' : 'success',
    }
  })
  const below = all.filter((r) => r.tone === 'warning')
  const missing = all.filter((r) => r.meter === null)
  const rows = view === '未评分' ? missing : view === '低于阈值' ? below : all
  const known = all.length - missing.length
  const good = known - below.length
  const ratio = known ? good / known : 0
  const name = view === '未评分' ? '未评分' : '低于 ' + limit + '%'
  return (
    <section
      className={'yuani-trust yuani-confidence ' + className}
      style={style}
      aria-label={label || '置信度'}
    >
      <div className="ytr-head ytr-flex">
        <Gauge size={18} aria-hidden />
        <strong>置信度</strong>
        <small>
          已评分 {known} / {all.length}
        </small>
      </div>
      <div className="ytr-summary ytr-flex">
        <div className="ytr-ring">
          <svg aria-hidden="true" width="76" height="76" viewBox="0 0 80 80" fill="none">
            <circle cx="40" cy="40" r="33" stroke="var(--yuani-border)" strokeWidth="6" />
            <circle
              cx="40"
              cy="40"
              r="33"
              pathLength="100"
              stroke="var(--yuani-primary)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="100"
              strokeDashoffset={100 - ratio * 100}
              transform="rotate(-90 40 40)"
            />
          </svg>
          <b>{known ? Math.round(ratio * 100) + '%' : '—'}</b>
        </div>
        <span>
          <strong>达标占比</strong>
          <small aria-live="polite">
            {good} 条达标 · {below.length} 条待核对
          </small>
        </span>
        <div className="ytr-adjust">
          <small>核对阈值</small>
          <div className="ytr-flex">
            <button
              type="button"
              aria-label="降低阈值"
              disabled={locked || !limit}
              onClick={() => adjust(-5)}
            >
              <Minus size={15} />
            </button>
            <b aria-live="polite">{limit}%</b>
            <button
              type="button"
              aria-label="提高阈值"
              disabled={locked || limit === 100}
              onClick={() => adjust(5)}
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
      </div>
      <div role="group" aria-label="评分范围" className="ytr-flex ytr-tabs">
        {['全部', '低于阈值', '未评分'].map((t, i) => (
          <button key={t} type="button" aria-pressed={view === t} disabled={disabled} onClick={() => show(t)}>
            {t} · {[all, below, missing][i].length}
          </button>
        ))}
      </div>
      <TrustRows
        key={view}
        rows={rows}
        activeId={activeId}
        disabled={disabled}
        onSelect={onSelect}
        empty={items.length ? '当前范围没有记录' : '暂无评分记录'}
      />
      <TrustFilter
        filter={filter}
        disabled={disabled}
        onFilter={onFilter}
        label={name}
        ids={(view === '未评分' ? missing : below).map((r) => r.id)}
      />
      {onFilter && view === '全部' && <small>筛选低于 {limit}% 的记录，未评分项单独列出。</small>}
    </section>
  )
}

export function RiskCheck({
  items,
  level,
  defaultLevel = '',
  onLevelChange,
  activeId,
  onSelect,
  filter,
  onFilter,
  disabled,
  className = '',
  style,
  'aria-label': label,
}: RiskCheckProps) {
  const [local, set] = useState(defaultLevel)
  const rows = items.map((r) => {
    const badge = r.level.trim() || '未检查'
    return { id: r.id, title: r.title, hint: r.reason || '暂无检查说明', badge, tone: tone(badge) }
  })
  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.badge, (counts.get(row.badge) ?? 0) + 1)
  const levels = [...counts.keys()]
  const picked = level ?? local
  const current = counts.has(picked) ? picked : ''
  const shown = current ? rows.filter((r) => r.badge === current) : rows
  const urgent = rows.filter((r) => r.tone === 'danger').length
  const unlisted = rows.filter((r) => r.tone === 'neutral').length
  function choose(name: string) {
    if (level === undefined) set(name)
    onLevelChange?.(name)
  }
  return (
    <section
      className={'yuani-trust yuani-risk-check ' + className}
      aria-label={label || '风险检查'}
      style={style}
    >
      <div className="ytr-head ytr-flex">
        {urgent ? <ShieldAlert size={18} aria-hidden /> : <ShieldCheck size={18} aria-hidden />}
        <strong>风险检查</strong>
        <small>共 {rows.length} 条</small>
      </div>
      {rows.length > 0 && (
        <div className="ytr-risk">
          <div className="ytr-flex">
            <strong>{urgent ? '优先核对 ' + urgent + ' 条高风险记录' : '风险分布'}</strong>
            <small>{unlisted ? '其他或未检查 ' + unlisted + ' 条' : '按记录中的风险标记统计'}</small>
          </div>
          <div className="ytr-stack" aria-hidden="true">
            {levels.map((name) => (
              <i key={name} data-tone={tone(name)} style={{ flexGrow: counts.get(name) }} />
            ))}
          </div>
        </div>
      )}
      <div className="ytr-flex ytr-tabs" role="group" aria-label="风险等级">
        {['', ...levels].map((name) => (
          <button
            type="button"
            key={name}
            data-tone={tone(name)}
            aria-pressed={current === name}
            disabled={disabled || (level !== undefined && !onLevelChange)}
            onClick={() => choose(name)}
          >
            {name && <i aria-hidden="true" />}
            {name || '全部'} · {name ? counts.get(name) : rows.length}
          </button>
        ))}
      </div>
      <TrustRows
        key={current}
        rows={shown}
        activeId={activeId}
        onSelect={onSelect}
        disabled={disabled}
        empty="暂无检查记录"
      />
      <TrustFilter
        filter={filter}
        onFilter={onFilter}
        disabled={disabled}
        label={current}
        ids={shown.map((r) => r.id)}
      />
    </section>
  )
}
