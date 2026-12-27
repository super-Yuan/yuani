import { useLayoutEffect, useState, type CSSProperties } from 'react'
import { ChartNoAxesColumn, Check, CheckCheck, CircleAlert, CornerDownLeft, Tags, X } from 'lucide-react'
import { evalPoints } from './evalQualityModel.ts'

type ReviewOptions = {
  recordId: string
  question: string
  value: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

export type EvalDimension = { title: string; weight: number; hint: string }
export type EvalRubricProps = ReviewOptions & {
  answer: string
  criteria: string
  dimensions?: readonly EvalDimension[]
  onScore?: (value: string) => string | void
}
export type ErrorLabelsProps = ReviewOptions & {
  answer: string
  options?: readonly string[]
  onLabel?: (value: string) => string | void
}
export type EvalVerdictProps = ReviewOptions & {
  score: string
  reason?: string
  onDecide?: (value: string, reason: string) => string | void
}

const rubric: readonly EvalDimension[] = [
  { title: '准确性', weight: 50, hint: '事实、数字和限制条件与依据相符' },
  { title: '完整性', weight: 30, hint: '覆盖提问中的每个要求' },
  { title: '可用性', weight: 20, hint: '表达清楚，下一步操作明确' },
]
const levels = [0, 25, 50, 75, 100]
const levelNames = ['不满足', '少量满足', '部分满足', '基本满足', '完全满足']
const defaultLabels = ['事实错误', '信息遗漏', '偏离问题', '格式错误', '缺少依据', '表达歧义']
const decisions = ['通过', '退回', '待验收']
function splitLabels(text: string) {
  return [
    ...new Set(
      text
        .split(/[、，,;；|\r\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
}
function submit(apply: () => string | void) {
  try {
    return apply() || ''
  } catch (error) {
    return error instanceof Error && error.message ? error.message : '提交失败，请检查后重试。'
  }
}

export function EvalRubric({
  recordId,
  question,
  answer,
  criteria,
  value,
  dimensions = rubric,
  onScore,
  disabled,
  className,
  style,
  'aria-label': label = '量表评分',
}: EvalRubricProps) {
  const [ratings, rate] = useState<number[]>([])
  const [issue, fail] = useState('')
  const identity = JSON.stringify([
    recordId,
    question,
    answer,
    criteria,
    value,
    dimensions,
    !!onScore,
    disabled,
  ])
  useLayoutEffect(() => {
    rate([])
    fail('')
  }, [identity])
  const weight = dimensions.reduce((n, d) => n + d.weight, 0)
  const invalid =
    !dimensions.length ||
    !Number.isFinite(weight) ||
    dimensions.some((d) => !d.title.trim() || !(d.weight > 0)) ||
    new Set(dimensions.map((d) => d.title.trim())).size !== dimensions.length
  const empty = !recordId || !question.trim() || !answer.trim()
  const ready = !empty && !invalid && dimensions.every((_, i) => ratings[i] !== undefined)
  const graded = dimensions.filter((_, i) => ratings[i] !== undefined).length
  const score = ready
    ? Math.round(dimensions.reduce((n, d, i) => n + ratings[i] * (d.weight / weight), 0))
    : 0
  const points = evalPoints(value)
  const saved = points !== null
  const locked = disabled || !onScore || empty || invalid
  function cancel() {
    rate([])
    fail('')
  }
  function save() {
    if (locked || !onScore || !ready) return
    const error = submit(() => onScore(String(score)))
    if (error) fail(error)
    else cancel()
  }
  return (
    <section
      className={['yuani-eval-review', 'yuani-eval-rubric', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && graded) {
          e.stopPropagation()
          cancel()
        }
      }}
    >
      <div className="yev-head">
        <span className="yev-icon">
          <ChartNoAxesColumn size={19} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small>
            {!onScore ? '只读 · ' : ''}
            {saved ? '已评 ' + points + ' 分' : value.trim() ? '分数异常 · ' + value : '未评分'}
          </small>
        </div>
        {ready && (
          <strong className="yev-score" key={score} aria-live="polite">
            {score} 分
          </strong>
        )}
      </div>
      {empty ? (
        <div className="yev-empty" role="status">
          需要完整的问题与回答才能评分。
        </div>
      ) : invalid ? (
        <div className="yev-error" role="alert">
          评分维度需有不同名称，权重必须为正数。
        </div>
      ) : (
        <>
          <div className="yev-context" key={recordId}>
            <strong>{question}</strong>
            <span>{answer}</span>
            {criteria.trim() && <small>评分依据 · {criteria}</small>}
          </div>
          <div className="yev-track" aria-hidden>
            <span
              style={{ transform: 'scaleX(' + (ready ? score : (points ?? 0)) / 100 + ')' }}
            />
          </div>
          {dimensions.map((d, i) => (
            <div className="yev-axis" role="group" aria-label={d.title} key={d.title}>
              <div className="yev-line">
                <strong>
                  {d.title} <span>{Number(((d.weight / weight) * 100).toFixed(1))}%</span>
                </strong>
                {ratings[i] !== undefined && (
                  <small key={ratings[i]}>
                    {levelNames[ratings[i] / 25]} · {Number((ratings[i] * (d.weight / weight)).toFixed(2))} 分
                  </small>
                )}
              </div>
              <small>{d.hint}</small>
              {onScore && (
                <div className="yev-scale">
                  {levels.map((n, j) => (
                    <button
                      key={n}
                      type="button"
                      disabled={locked}
                      aria-pressed={ratings[i] === n}
                      aria-label={d.title + ' ' + n + ' 分'}
                      title={levelNames[j]}
                      onClick={() => {
                        const next = ratings.slice()
                        next[i] = n
                        rate(next)
                        fail('')
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {issue && (
            <div role="alert" className="yev-error">
              <CircleAlert size={15} aria-hidden />
              {issue}
            </div>
          )}
          {onScore && (
            <div className="yev-line yev-bottom">
              <small aria-live="polite">
                {ready ? '加权后取整' : (saved?'重新评分 · ':'已评 ') + graded + ' / ' + dimensions.length + ' 项'}
              </small>
              <div className="yev-actions">
                <button type="button" disabled={locked || !graded} onClick={cancel}>
                  重置
                </button>
                <button type="button" className="yev-primary" disabled={locked || !ready} onClick={save}>
                  <Check size={15} aria-hidden />
                  确认评分
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export function ErrorLabels({
  recordId,
  question,
  answer,
  value,
  options = defaultLabels,
  onLabel,
  disabled,
  className,
  style,
  'aria-label': label = '错误标注',
}: ErrorLabelsProps) {
  const [draft, edit] = useState<string[]>()
  const [typed, type] = useState('')
  const [issue, fail] = useState('')
  const identity = JSON.stringify([recordId, question, answer, value, options, !!onLabel, disabled])
  useLayoutEffect(() => {
    edit(undefined)
    type('')
    fail('')
  }, [identity])
  const original = splitLabels(value)
  const tags = draft ?? original
  const available = [...new Set([...splitLabels(options.join('、')), ...original, ...tags])]
  const dirty = tags.join('、') !== original.join('、')
  const locked = disabled || !onLabel || !recordId
  function reset() {
    edit(undefined)
    type('')
    fail('')
  }
  function add() {
    if (locked) return
    const incoming = splitLabels(typed)
    if (!incoming.length) return fail('请先填写标签名称。')
    if (incoming.some((v) => v.length > 32)) return fail('单个标签不能超过 32 个字符。')
    const all = [...new Set([...tags, ...incoming])]
    if (all.length === tags.length) return fail('这些标签已经选中。')
    edit(all)
    type('')
    fail('')
  }
  function save() {
    if (!onLabel || locked || !dirty || typed.trim()) return
    const error = submit(() => onLabel(tags.join('、')))
    if (error) fail(error)
    else reset()
  }
  return (
    <section
      className={['yuani-eval-review', 'yuani-error-labels', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.nativeEvent.isComposing && (dirty || typed || issue)) {
          e.stopPropagation()
          reset()
        }
      }}
    >
      <div className="yev-head">
        <span className="yev-icon">
          <Tags size={19} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small aria-live="polite">
            {!onLabel ? '只读 · ' : dirty ? '待确认 · ' : ''}
            {tags.length ? '已选 ' + tags.length + ' 项' : '无标签'}
          </small>
        </div>
        {onLabel && tags.length > 0 && (
          <button
            type="button"
            disabled={locked}
            onClick={() => {
              edit([])
              type('')
              fail('')
            }}
          >
            清空
          </button>
        )}
      </div>
      {!recordId ? (
        <div className="yev-empty" role="status">
          请选择要标注的记录。
        </div>
      ) : (
        <>
          <div className="yev-context" key={recordId}>
            <strong>{question || '未提供问题'}</strong>
            <span>{answer || '未提供回答'}</span>
          </div>
          {onLabel ? (
            <div className="yev-actions" role="group" aria-label="错误类型">
              {available.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="yev-tag"
                  disabled={locked}
                  aria-pressed={tags.includes(tag)}
                  onClick={() => {
                    edit(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])
                    fail('')
                  }}
                >
                  {tags.includes(tag) && <Check size={14} aria-hidden />}
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="yev-actions">
              {tags.map((tag) => (
                <span className="yev-result" key={tag}>
                  {tag}
                </span>
              ))}
              {!tags.length && <small>尚未标注错误类型。</small>}
            </div>
          )}
          {onLabel && (
            <>
              <div className="yev-add">
                <input
                  aria-label="自定义标签"
                  placeholder="输入自定义标签，回车添加"
                  value={typed}
                  disabled={locked}
                  maxLength={256}
                  onChange={(e) => {
                    type(e.currentTarget.value)
                    fail('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      e.stopPropagation()
                      add()
                    }
                  }}
                />
                <button type="button" disabled={locked || !typed.trim()} onClick={add}>
                  <CornerDownLeft size={14} aria-hidden />
                  添加
                </button>
              </div>
              {issue && (
                <div role="alert" className="yev-error">
                  <CircleAlert size={15} aria-hidden />
                  {issue}
                </div>
              )}
              <div className="yev-line yev-bottom">
                <small>
                  {typed.trim()
                    ? '请先添加或清空输入'
                    : dirty && !tags.length
                      ? '确认后移除全部标注'
                      : '可多选'}
                </small>
                <div className="yev-actions">
                  <button type="button" onClick={reset} disabled={locked || (!dirty && !typed && !issue)}>
                    取消
                  </button>
                  <button
                    type="button"
                    className="yev-primary"
                    disabled={locked || !dirty || !!typed.trim()}
                    onClick={save}
                  >
                    确认标注
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

export function EvalVerdict({
  recordId,
  question,
  value,
  score,
  reason = '',
  onDecide,
  disabled,
  className,
  style,
  'aria-label': label = '验收决策',
}: EvalVerdictProps) {
  const [choice, choose] = useState('')
  const [note, write] = useState('')
  const [issue, fail] = useState('')
  const identity = JSON.stringify([recordId, question, score, value, reason, !!onDecide, disabled])
  useLayoutEffect(() => {
    choose('')
    write('')
    fail('')
  }, [identity])
  const saved = value.trim() || '待验收'
  const points = evalPoints(score)
  const graded = points !== null
  const locked = disabled || !onDecide || !recordId
  function cancel() {
    choose('')
    write('')
    fail('')
  }
  function save() {
    if (locked || !onDecide || !choice || (!graded && choice === '通过')) return
    if (!note.trim()) return fail('请填写验收理由。')
    const error = submit(() => onDecide(choice, note.trim()))
    if (error) fail(error)
    else cancel()
  }
  return (
    <section
      className={['yuani-eval-review', 'yuani-eval-verdict', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.nativeEvent.isComposing && choice) {
          e.stopPropagation()
          cancel()
        }
      }}
    >
      <div className="yev-head">
        <span className="yev-icon">
          <CheckCheck size={19} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small>
            {!onDecide ? '只读 · ' : ''}
            {graded ? '当前评分 ' + points + ' 分' : score.trim() ? '分数异常' : '未评分'}
          </small>
        </div>
        <span key={saved} className="yev-result" data-verdict={saved}>
          {saved}
        </span>
      </div>
      {!recordId ? (
        <div className="yev-empty" role="status">
          请选择要验收的记录。
        </div>
      ) : (
        <>
          <div className="yev-context" key={identity}>
            <strong>{question || '未提供问题'}</strong>
            <span>{reason || '尚无验收理由'}</span>
          </div>
          {onDecide && (
            <>
              {!graded && <small>通过前请先完成有效评分，允许范围为 0 至 100 分。</small>}
              <div className="yev-actions yev-choices" role="group" aria-label="选择验收结果">
                {decisions.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={choice === d}
                    disabled={locked || (d === '通过' && !graded)}
                    onClick={() => {
                      if (choice === d) cancel()
                      else {
                        choose(d)
                        fail('')
                      }
                    }}
                  >
                    {d === '通过' ? (
                      <Check size={15} aria-hidden />
                    ) : d === '退回' ? (
                      <X size={15} aria-hidden />
                    ) : null}
                    {d}
                  </button>
                ))}
              </div>
              {choice && (
                <div className="yev-decision">
                  <div className="yev-line">
                    <strong>验收理由 · {choice}</strong>
                    <small>{note.length} / 300</small>
                  </div>
                  <textarea
                    aria-label="验收理由"
                    rows={3}
                    aria-required
                    aria-invalid={!!issue && !note.trim()}
                    placeholder="写明判断依据及下一步安排"
                    value={note}
                    maxLength={300}
                    disabled={locked}
                    onChange={(e) => {
                      write(e.currentTarget.value)
                      fail('')
                    }}
                  />
                  {issue && (
                    <div className="yev-error" role="alert">
                      <CircleAlert size={15} aria-hidden />
                      {issue}
                    </div>
                  )}
                  <div className="yev-line">
                    <small>
                      {saved} → {choice}
                    </small>
                    <div className="yev-actions">
                      <button type="button" disabled={locked} onClick={cancel}>
                        取消
                      </button>
                      <button type="button" className="yev-primary" disabled={locked} onClick={save}>
                        确认验收
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  )
}
