import { useState, useLayoutEffect, useRef, type CSSProperties } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  ListChecks,
  Minus,
  Plus,
  X,
} from 'lucide-react'
import { evalDelta, evalPoints, evalQualityBand, evalQualityRanges } from './evalQualityModel.ts'
export { matchEvalQuality } from './evalQualityModel.ts'

export type EvalQualityItem = {
  id: string
  title: string
  score: string
  baseline?: string
  category?: string
}
type CommonProps = {
  items: readonly EvalQualityItem[]
  activeId?: string
  onSelect?: (id: string) => void
  disabled?: boolean
  filter?: string
  onFilter?: (filter: string) => void
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export type RegressionCompareProps = CommonProps & {
  tolerance?: number
  defaultTolerance?: number
  onToleranceChange?: (value: number) => void
}
export type QualityGateProps = CommonProps & {
  threshold?: number
  defaultThreshold?: number
  onThresholdChange?: (value: number) => void
}

function signed(value: number) {
  return (value > 0 ? '+' : '') + value
}
function mean(points: number, total: number) {
  return total ? Number((points / total).toFixed(2)) : '—'
}

export function RegressionCompare({
  tolerance,
  defaultTolerance = 0,
  onToleranceChange,
  ...props
}: RegressionCompareProps) {
  return (
    <QualityPanel
      {...props}
      mode="RegressionCompare"
      limit={tolerance}
      initial={defaultTolerance}
      change={onToleranceChange}
    />
  )
}
export function QualityGate({
  threshold,
  defaultThreshold = 80,
  onThresholdChange,
  ...props
}: QualityGateProps) {
  return (
    <QualityPanel
      {...props}
      mode="QualityGate"
      limit={threshold}
      initial={defaultThreshold}
      change={onThresholdChange}
    />
  )
}

function QualityPanel({
  mode,
  limit,
  initial,
  change,
  items,
  activeId,
  onSelect,
  disabled,
  filter,
  onFilter,
  className = '',
  style,
  'aria-label': label,
}: CommonProps & {
  mode: 'RegressionCompare' | 'QualityGate'
  limit?: number
  initial: number
  change?: (value: number) => void
}) {
  const regression = mode === 'RegressionCompare'
  const title = regression ? '回归对比' : '质量门槛'
  const control = regression ? '容差' : '门槛'
  const [local, set] = useState(initial)
  const [view, preview] = useState(-1)
  const [pager, go] = useState({ anchor: activeId, page: -1 })
  const lastFilter = useRef(filter)
  useLayoutEffect(() => {
    // Clearing a chip from the page toolbar and clearing it inside the panel are equivalent.
    if (lastFilter.current && !filter) {
      preview(-1)
      go({ anchor: activeId, page: -1 })
    }
    lastFilter.current = filter
  }, [filter, activeId])
  const raw = limit ?? local
  const cutoff = Number.isFinite(raw) ? Math.round(Math.min(100, Math.max(0, raw))) : regression ? 0 : 80
  const locked = disabled || (limit !== undefined && !change)
  function adjust(next: number) {
    if (limit === undefined) set(next)
    change?.(next)
  }
  const ranges = evalQualityRanges(mode, cutoff)
  const counts = ranges.map(() => 0)
  let current = 0,
    previous = 0
  const rows = items.map((item) => {
    const score = evalPoints(item.score)
    const baseline = evalPoints(item.baseline ?? '')
    const band = evalQualityBand(mode, cutoff, score, baseline)
    const delta = evalDelta(score, baseline)
    counts[band]++
    if (score !== null && (!regression || baseline !== null)) {
      current += score
      previous += baseline ?? 0
    }
    const tone =
      band === 0
        ? 'low'
        : band === ranges.length - 1
          ? 'unknown'
          : band === ranges.length - 2
            ? 'high'
            : 'flat'
    return { item, score, baseline, band, delta, tone }
  })
  const valid = rows.length - counts[ranges.length - 1]
  const shown = view < 0 ? rows : rows.filter((r) => r.band === view)
  const selected = shown.findIndex((r) => r.item.id === activeId)
  const pages = Math.ceil(shown.length / 4)
  const page = Math.max(
    0,
    Math.min(pages - 1, pager.anchor === activeId && pager.page >= 0 ? pager.page : Math.floor(selected / 4)),
  )
  const rule = ranges[view]?.filter ?? ''
  const average = mean(current - previous, valid)
  const passed = valid ? (counts[1] / valid) * 100 : 0
  function choose(next: number) {
    preview(next)
    go({ anchor: activeId, page: -1 })
  }
  return (
    <section
      className={'yuani-eval-quality ' + className}
      data-kind={mode}
      aria-label={label || title}
      style={style}
    >
      <div className="yeq-line yeq-head">
        {regression ? <GitCompareArrows size={18} aria-hidden /> : <ListChecks size={18} aria-hidden />}
        <strong>{title}</strong>
        <small>
          {regression ? '可对照' : '已评分'} {valid} / {items.length}
        </small>
      </div>
      <div className="yeq-summary">
        <div className="yeq-line yeq-stats">
          <div>
            <small>{regression ? '平均分差' : '达标率'}</small>
            <b key={regression ? String(average) : String(passed)}>
              {regression
                ? typeof average === 'number'
                  ? signed(average)
                  : '—'
                : valid
                  ? Number(passed.toFixed(1)) + '%'
                  : '—'}
            </b>
          </div>
          {regression ? (
            <div className="yeq-line yeq-means">
              <span>
                <small>基线均分</small>
                {mean(previous, valid)}
              </span>
              <ArrowRight size={16} aria-hidden />
              <span>
                <small>当前均分</small>
                {mean(current, valid)}
              </span>
            </div>
          ) : (
            <div className="yeq-rate">
              <small aria-live="polite">
                {counts[1]} 条达标 · {counts[0]} 条未达标
              </small>
              <div aria-hidden="true">
                <i style={{ transform: 'scaleX(' + passed / 100 + ')' }} />
              </div>
            </div>
          )}
        </div>
        <div className="yeq-line yeq-control">
          <span>
            {control}{' '}
            <strong>
              {regression ? '±' : ''}
              {cutoff} 分
            </strong>
          </span>
          <button
            type="button"
            aria-label={'降低' + control}
            disabled={locked || cutoff === 0}
            onClick={() => adjust(cutoff - 1)}
          >
            <Minus size={14} aria-hidden />
          </button>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            aria-label={control}
            aria-valuetext={cutoff + ' 分'}
            disabled={locked}
            value={cutoff}
            style={{ backgroundSize: cutoff + '% 4px,100% 4px' }}
            onChange={(e) => adjust(Number(e.currentTarget.value))}
          />
          <button
            type="button"
            aria-label={'提高' + control}
            disabled={locked || cutoff === 100}
            onClick={() => adjust(cutoff + 1)}
          >
            <Plus size={14} aria-hidden />
          </button>
        </div>
        <small>
          {regression ? '分差在容差内计为持平，缺分不计入均分。' : '达到门槛即达标，未评分不计入达标率。'}
        </small>
      </div>
      <div className="yeq-line yeq-views" role="group" aria-label={title + '分组'}>
        <button type="button" aria-pressed={view < 0} onClick={() => choose(-1)} disabled={disabled}>
          全部 · {rows.length}
        </button>
        {ranges.map((r, i) => (
          <button
            type="button"
            key={r.name}
            aria-pressed={view === i}
            disabled={disabled}
            onClick={() => choose(i)}
          >
            {r.name} · {counts[i]}
          </button>
        ))}
      </div>
      <div className="yeq-list" key={view + '-' + page}>
        {shown.slice(page * 4, page * 4 + 4).map(({ item, score, baseline, band, delta, tone }) => (
          <button
            className="yeq-row"
            type="button"
            key={item.id}
            aria-pressed={activeId === item.id}
            data-tone={tone}
            disabled={disabled || !onSelect}
            onClick={() => onSelect?.(item.id)}
          >
            <span className="yeq-desc">
              <strong>{item.title}</strong>
              <small>
                {item.category ? item.category + ' · ' : ''}
                {regression ? '基线 ' + (baseline ?? '—') + ' → 当前 ' : ''}
                {score === null ? '未评分' : score + ' 分'}
              </small>
            </span>
            <span className="yeq-track" aria-hidden="true">
              {regression && baseline !== null && (
                <i className="yeq-start" style={{ left: baseline + '%' }} />
              )}
              {!regression && <i className="yeq-limit" style={{ left: cutoff + '%' }} />}
              {score !== null && <i className="yeq-end" style={{ left: score + '%' }} />}
              {score !== null && (!regression || baseline !== null) && (
                <i
                  className="yeq-distance"
                  style={{
                    left: (regression ? Math.min(score, baseline ?? 0) : 0) + '%',
                    width: (regression ? Math.abs(delta ?? 0) : score) + '%',
                  }}
                />
              )}
            </span>
            <b>
              {ranges[band].name}
              {regression && delta !== null ? ' ' + signed(delta) : ''}
            </b>
          </button>
        ))}
        {!shown.length && (
          <small role="status" className="yeq-empty">
            {items.length ? '当前范围没有样本' : '暂无评测样本'}
          </small>
        )}
      </div>
      {pages > 1 && (
        <div className="yeq-line yeq-page">
          <button
            type="button"
            disabled={disabled || page === 0}
            onClick={() => go({ anchor: activeId, page: page - 1 })}
            aria-label="上一页"
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          <small aria-live="polite">
            {page + 1} / {pages}
          </small>
          <button
            type="button"
            disabled={disabled || page + 1 === pages}
            onClick={() => go({ anchor: activeId, page: page + 1 })}
            aria-label="下一页"
          >
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      )}
      {onFilter && (
        <div className="yeq-line yeq-actions">
          {filter ? (
            <button type="button" disabled={disabled} aria-label="清除筛选" onClick={() => onFilter('')}>
              <X size={14} aria-hidden />
              {filter}
            </button>
          ) : (
            <small>{rule || '选择分组预览范围'}</small>
          )}
          <button
            className="yeq-apply"
            type="button"
            disabled={disabled || !rule || !shown.length || rule === filter}
            onClick={() => onFilter(rule)}
          >
            {rule && rule === filter ? '已应用' : '应用筛选'} · {shown.length} 条
          </button>
        </div>
      )}
    </section>
  )
}
