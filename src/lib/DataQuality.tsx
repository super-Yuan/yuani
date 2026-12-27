import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Copy,
  FileWarning,
  LocateFixed,
  ScanLine,
  ShieldCheck,
  SquarePen,
  TrendingUp,
  WandSparkles,
} from 'lucide-react'
import { Button, Input, Select } from './Elements.tsx'
import { Dialog } from './Overlay.tsx'
import type { Dataset } from './tabular.ts'
import { QualityPager } from './QualityPager.tsx'
import {
  inspectQuality,
  qualityRepairs,
  applyQualityChanges,
  type QualityRule,
  type QualityIssue,
  type QualityChange,
} from './qualityModel.ts'

export type { QualityRule, QualityIssue, QualityChange } from './qualityModel.ts'
export type DataQualityProps = {
  data: Dataset
  rules?: readonly QualityRule[]
  onSelect?: (rowIndex: number) => void
  onChange?: (next: Dataset) => string | void
  preserveRows?: boolean
  readOnly?: boolean
  className?: string
  'aria-label'?: string
}
type Filter = QualityIssue['kind'] | 'all'
type Review = { data: Dataset; changes: QualityChange[]; next: Dataset; remaining: number; ruleKey: string }
const categories = [
  { kind: 'missing', label: '缺失', icon: FileWarning },
  { kind: 'duplicate', label: '重复', icon: Copy },
  { kind: 'format', label: '格式', icon: ScanLine },
  { kind: 'outlier', label: '异常', icon: TrendingUp },
] as const
const pageSize = 6

function validateRules(data: Dataset, rules?: readonly QualityRule[]) {
  for (const rule of rules ?? []) {
    if (!data.columns.includes(rule.column)) return '找不到规则指定的列「' + rule.column + '」'
    if (
      (rule.min !== undefined && !Number.isFinite(rule.min)) ||
      (rule.max !== undefined && !Number.isFinite(rule.max)) ||
      (rule.min !== undefined && rule.max !== undefined && rule.min > rule.max)
    )
      return '「' + rule.column + '」的数值范围无效'
  }
  return ''
}
function sameData(a: Dataset, b: Dataset) {
  if (a === b) return true
  return (
    a.columns.length === b.columns.length &&
    a.columns.every((c, i) => c === b.columns[i]) &&
    a.rows.length === b.rows.length &&
    a.rows.every((row, i) => row.length === b.rows[i].length && row.every((cell, j) => cell === b.rows[i][j]))
  )
}

export function DataQuality({
  data,
  rules,
  onSelect,
  onChange,
  preserveRows = true,
  readOnly,
  className,
  'aria-label': label = '数据质检',
}: DataQualityProps) {
  const issues = useMemo(() => inspectQuality(data, rules), [data, rules])
  const [filter, setFilter] = useState<Filter>('all')
  const [column, setColumn] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<QualityIssue>()
  const [editing, setEditing] = useState<QualityIssue>()
  const [draft, setDraft] = useState('')
  const [review, setReview] = useState<Review>()
  const [reviewPage, setReviewPage] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const warning = validateRules(data, rules)
  const editable = !!onChange && !readOnly && !warning
  const ruleKey = JSON.stringify([rules, preserveRows])
  const keyword = query.trim().toLocaleLowerCase()
  const activeColumn = data.columns.includes(column) ? column : ''
  const counts = useMemo(() => {
    const tally = { missing: 0, duplicate: 0, format: 0, outlier: 0 }
    const flagged = new Set<number>()
    for (const issue of issues) {
      tally[issue.kind]++
      flagged.add(issue.rowIndex)
    }
    return { tally, rows: flagged.size }
  }, [issues])
  const shown = useMemo(
    () =>
      issues.filter(
        (issue) =>
          (filter === 'all' || filter === issue.kind) &&
          (!activeColumn || activeColumn === issue.column) &&
          (!keyword ||
            [issue.value, issue.column, issue.message, String(issue.rowIndex + 1)].some((value) =>
              value.toLocaleLowerCase().includes(keyword),
            )),
      ),
    [issues, filter, activeColumn, keyword],
  )
  const fixes = useMemo(
    () => (editable ? qualityRepairs(data, shown, preserveRows) : []),
    [editable, data, shown, preserveRows],
  )
  const pages = Math.ceil(shown.length / pageSize)
  const current = Math.min(page, Math.max(0, pages - 1))
  const offset = current * pageSize
  const visible = shown.slice(offset, offset + pageSize)
  const stale = !!review && (review.ruleKey !== ruleKey || !sameData(review.data, data))
  const selection =
    selected &&
    visible.find(
      (issue) =>
        issue.rowIndex === selected.rowIndex &&
        issue.kind === selected.kind &&
        issue.column === selected.column,
    )
  function reset() {
    setFilter('all')
    setColumn('')
    setQuery('')
    setPage(0)
  }
  function locate(issue: QualityIssue) {
    setSelected(issue)
    onSelect?.(issue.rowIndex)
  }
  function edit(issue: QualityIssue) {
    setDraft(issue.suggestion ?? issue.value)
    setEditing(issue)
    setDialogError('')
  }
  function preview(changes: QualityChange[], manual?: QualityIssue) {
    if (!editable || !changes.length) return
    setError('')
    setDialogError('')
    try {
      const next = applyQualityChanges(data, changes, preserveRows, rules)
      const remaining = inspectQuality(next, rules)
      if (
        manual &&
        remaining.some(
          (i) =>
            (i.rowIndex === manual.rowIndex || i.duplicateOf === manual.rowIndex) &&
            i.column === manual.column,
        )
      ) {
        setDialogError('修改后该单元格仍有问题，请核对填写内容。')
        return
      }
      setReviewPage(0)
      setReview({ data, next, changes, remaining: remaining.length, ruleKey })
      setEditing(undefined)
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : '无法生成预览。'
      if (manual) setDialogError(reason)
      else setError(reason)
    }
  }
  function confirm() {
    if (!editable || !review || stale) return
    const reason = onChange?.(review.next)
    if (reason) {
      setDialogError(reason)
      return
    }
    setMessage('已应用 ' + review.changes.length + ' 项修改')
    setReview(undefined)
    setSelected(undefined)
    setError('')
    reset()
  }
  const changes = review?.changes ?? []
  const deleted = changes.filter((c) => c.remove).length
  const passed = data.rows.length - counts.rows
  const ratio = data.rows.length ? Math.floor((passed / data.rows.length) * 1000) / 10 : 0
  const clearFilters = filter !== 'all' || !!activeColumn || !!keyword
  return (
    <section
      className={['yuani-dq', 'yuani-data-quality', className].filter(Boolean).join(' ')}
      aria-label={label}
    >
      <header className="yuani-dq-head">
        <span className="yuani-dq-symbol">
          <ShieldCheck size={20} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small>
            共 {data.rows.length} 行 · {counts.rows} 行需核对
          </small>
        </div>
        {!!data.rows.length && !warning && (
          <span className="yuani-dq-percent" data-pending={!!counts.rows || undefined}>
            通过 {ratio}%
          </span>
        )}
      </header>
      <div className="yuani-dq-bar" aria-hidden>
        <span style={{ width: ratio + '%' }} />
      </div>
      {warning && (
        <div role="alert" className="yuani-dq-inline-error">
          {warning}
        </div>
      )}
      <div className="yuani-dq-filters" role="group" aria-label="按问题类型筛选">
        {categories.map(({ kind, label: caption, icon: Icon }) => (
          <button
            type="button"
            key={kind}
            data-kind={kind}
            aria-label={caption}
            aria-pressed={filter === kind}
            onClick={() => {
              setFilter(filter === kind ? 'all' : kind)
              setPage(0)
            }}
          >
            <span>
              <Icon size={15} aria-hidden />
              {caption}
            </span>
            <strong key={counts.tally[kind]}>{counts.tally[kind]}</strong>
          </button>
        ))}
      </div>
      <div className="yuani-dq-tools">
        <Input
          type="search"
          aria-label="搜索质检问题"
          placeholder="搜索原值、列名或行号"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
        />
        <Select
          mode="search"
          aria-label="筛选问题列"
          value={activeColumn}
          placeholder="全部列"
          options={data.columns}
          onChange={(value) => {
            setColumn(value)
            setPage(0)
          }}
        />
        {clearFilters && (
          <button type="button" className="yuani-dq-link" onClick={reset}>
            清空筛选
          </button>
        )}
      </div>
      <div className="yuani-dq-summary">
        <strong aria-live="polite">{shown.length} 项问题</strong>
        <QualityPager page={current} pages={pages} onPage={setPage} label="质检问题翻页" />
      </div>
      {visible.length ? (
        <div className="yuani-dq-list" key={current + filter + activeColumn}>
          {visible.map((issue, i) => {
            const selectedRow = selection === issue
            const caption = categories.find((c) => c.kind === issue.kind)?.label
            return (
              <div
                className="yuani-dq-issue"
                key={issue.rowIndex + '-' + issue.column + '-' + i}
                data-kind={issue.kind}
                data-selected={selectedRow || undefined}
              >
                <button
                  type="button"
                  className="yuani-dq-locate"
                  aria-label={'定位第 ' + (issue.rowIndex + 1) + ' 行 ' + issue.column + ' ' + caption}
                  aria-expanded={selectedRow}
                  onClick={() => {
                    if (selectedRow) setSelected(undefined)
                    else locate(issue)
                  }}
                >
                  <span className="yuani-dq-kind">{caption}</span>
                  <span>
                    <strong>
                      第 {issue.rowIndex + 1} 行 · {issue.column}
                    </strong>
                    <small>{issue.message}</small>
                  </span>
                  <span className="yuani-dq-value" title={issue.value}>
                    {issue.value.trim() || '空值'}
                  </span>
                  <LocateFixed size={15} aria-hidden />
                </button>
                {editable && (
                  <button
                    type="button"
                    className="yuani-dq-edit"
                    aria-label={'编辑第 ' + (issue.rowIndex + 1) + ' 行 ' + issue.column}
                    onClick={() => edit(issue)}
                  >
                    <SquarePen size={16} aria-hidden />
                  </button>
                )}
                {selectedRow && (
                  <dl className="yuani-dq-detail">
                    {data.columns.map((name, index) => (
                      <div key={name} data-current={name === issue.column || undefined}>
                        <dt>{name}</dt>
                        <dd>{data.rows[issue.rowIndex][index] || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="yuani-dq-empty">
          <CheckCircle2 size={18} aria-hidden />
          {warning
            ? '请先检查规则配置'
            : !data.rows.length
              ? '暂无待检查的数据'
              : !issues.length
                ? '当前规则下未发现问题'
                : '未找到匹配的问题'}
        </div>
      )}
      <footer className="yuani-dq-foot">
        <span role="status" data-error={!!error || undefined}>
          {error ||
            message ||
            (editable && shown.length
              ? fixes.length
                ? '按当前筛选范围预览'
                : '请逐项检查原值'
              : rules
                ? '按指定规则检查'
                : '根据列名与数据类型检查')}
        </span>
        {editable && !!issues.length && (
          <Button icon={<WandSparkles size={16} />} disabled={!fixes.length} onClick={() => preview(fixes)}>
            预览修复 · {fixes.length}
          </Button>
        )}
      </footer>
      <Dialog
        title={editing ? '修改单元格' : '确认修复'}
        open={editable && !!(editing || review)}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(undefined)
            setReview(undefined)
          }
        }}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(undefined)
                setReview(undefined)
              }}
            >
              取消
            </Button>
            {editing ? (
              <Button
                disabled={draft === editing.value}
                onClick={() =>
                  preview(
                    [
                      {
                        rowIndex: editing.rowIndex,
                        column: editing.column,
                        before: editing.value,
                        after: draft,
                      },
                    ],
                    editing,
                  )
                }
              >
                预览修改
              </Button>
            ) : (
              <Button disabled={stale} onClick={confirm}>
                确认修复
              </Button>
            )}
          </>
        }
      >
        {editing && (
          <div className="yuani-dq-review">
            <strong>
              第 {editing.rowIndex + 1} 行 · {editing.column}
            </strong>
            <span>
              {editing.message} · 原值 {editing.value.trim() || '为空'}
            </span>
            <Input
              aria-label="修复值"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                setDialogError('')
              }}
            />
          </div>
        )}
        {review && (
          <div className="yuani-dq-review">
            <strong>
              {changes.length - deleted} 处值变更
              {deleted ? ' · 删除 ' + deleted + ' 条完全重复的记录' : ' · 保持行数和顺序'}
            </strong>
            <div className="yuani-dq-summary">
              <span>预计还剩 {review.remaining} 项问题</span>
              <QualityPager
                page={reviewPage}
                pages={Math.ceil(changes.length / pageSize)}
                onPage={setReviewPage}
                label="修复预览翻页"
              />
            </div>
            <div className="yuani-dq-scroll" tabIndex={0} role="region" aria-label="修复前后对照">
              <table>
                <thead>
                  <tr>
                    <th>行 / 字段</th>
                    <th>原值</th>
                    <th>修改后</th>
                  </tr>
                </thead>
                <tbody>
                  {changes.slice(reviewPage * pageSize, (reviewPage + 1) * pageSize).map((change, i) => (
                    <tr key={i}>
                      <th scope="row">
                        {change.rowIndex + 1} · {change.column}
                      </th>
                      <td>{change.before.trim() || '空值'}</td>
                      <td data-invalid={change.remove || undefined}>
                        {change.remove ? '删除整行' : change.after || '空值'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {(dialogError || stale) && (
          <p role="alert" className="yuani-dq-inline-error">
            {stale ? '数据或规则已更新，请取消后重新预览。' : dialogError}
          </p>
        )}
      </Dialog>
    </section>
  )
}
