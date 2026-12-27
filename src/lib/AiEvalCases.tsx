import { useLayoutEffect, useState, useRef, type CSSProperties } from 'react'
import {
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers3,
  Search,
  Shuffle,
  X,
} from 'lucide-react'
import { Button } from './Elements.tsx'
import { inlineParts } from './viewerModel.ts'

type Common = { className?: string; style?: CSSProperties; disabled?: boolean; 'aria-label'?: string }
export type EvalSetItem = { id: string; code?: string; title: string; category: string; status: string }
export type EvalSetProps = Common & {
  items: readonly EvalSetItem[]
  activeId?: string
  onSelect?: (id: string) => void
  filter?: string
  onFilter?: (category: string) => void
}
export type ReferenceAnswerProps = Common & {
  recordId: string
  question: string
  reference: string
  answer: string
  onDetail?: () => void
}
export type BlindVoteProps = Common & {
  recordId: string
  question: string
  answerA: string
  answerB: string
  value: string
  onVote?: (value: string) => string | void
  swap?: boolean
}

function Lookup({
  label,
  value,
  disabled,
  update,
  enter,
}: {
  label: string
  value: string
  disabled?: boolean
  update: (q: string) => void
  enter?: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="yec-search">
      <Search size={16} aria-hidden />
      <input
        ref={input}
        aria-label={label}
        placeholder={label}
        value={value}
        disabled={disabled}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            e.stopPropagation()
            update('')
          }
          if (e.key === 'Enter') {
            e.preventDefault()
            enter?.()
          }
        }}
      />
      {value && (
        <button
          type="button"
          aria-label="清空查找"
          disabled={disabled}
          onClick={() => {
            update('')
            input.current?.focus()
          }}
        >
          <X size={15} aria-hidden />
        </button>
      )}
    </div>
  )
}

const pageSize = 4
export function EvalSet({
  items,
  activeId,
  onSelect,
  filter,
  onFilter,
  disabled,
  className,
  style,
  'aria-label': label = '评测样本集',
}: EvalSetProps) {
  const [local, select] = useState('')
  const [category, choose] = useState('')
  const [query, search] = useState('')
  const [offset, move] = useState(0)
  const [expanded, toggle] = useState(false)
  const groups = new Map<string, number>()
  const seen = new Set<string>()
  let invalid = false
  for (const item of items) {
    if (item.category.trim()) groups.set(item.category, (groups.get(item.category) ?? 0) + 1)
    if (!item.id.trim() || seen.has(item.id)) invalid = true
    seen.add(item.id)
  }
  const active = activeId ?? local
  const scope = filter ?? (groups.has(category) ? category : '')
  const term = query.trim().toLowerCase()
  const results = items.filter(
    (row) =>
      (!scope || row.category === scope) &&
      (!term || [row.title, row.code?.trim() || row.id, row.status].some((s) => s.toLowerCase().includes(term))),
  )
  const target = results.findIndex((row) => row.id === active)
  useLayoutEffect(() => {
    move(Math.max(0, Math.floor(target / pageSize)))
  }, [target, active, scope, query])
  const pages = Math.max(1, Math.ceil(results.length / pageSize))
  const page = Math.min(offset, pages - 1)
  const start = page * pageSize
  function apply(name: string) {
    choose(name)
    onFilter?.(name)
  }
  function pick(id: string) {
    if (invalid || disabled) return
    select(id)
    onSelect?.(id)
  }
  return (
    <section
      className={['yuani-eval-set', 'yec-panel', className].filter(Boolean).join(' ')}
      style={style}
      aria-label={label}
    >
      <div className="yec-heading">
        <span className="yec-icon">
          <Layers3 size={18} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small aria-live="polite">
            {results.length} / {items.length} 条样本 · {groups.size} 个分类
          </small>
        </div>
      </div>
      {items.length > 0 && (
        <Lookup
          value={query}
          label="查找样本或状态"
          disabled={disabled}
          update={search}
          enter={() => {
            if (results[start]) pick(results[start].id)
          }}
        />
      )}
      {(groups.size > 0 || !!scope) && (
        <div className="yec-chips" role="group" aria-label="按分类筛选">
          <button type="button" aria-pressed={!scope} disabled={disabled} onClick={() => apply('')}>
            全部
          </button>
          {[...groups]
            .filter(([name], i) => expanded || i < 4 || name === scope)
            .map(([name, count]) => (
              <button
                type="button"
                key={name}
                disabled={disabled}
                aria-pressed={name === scope}
                onClick={() => apply(name === scope ? '' : name)}
              >
                {name} · {count}
              </button>
            ))}
          {groups.size > 4 && (
            <button
              type="button"
              disabled={disabled}
              aria-expanded={expanded}
              onClick={() => toggle(!expanded)}
            >
              {expanded ? '收起分类' : '更多分类'}
            </button>
          )}
        </div>
      )}
      {invalid && <span role="alert">样本标识为空或重复，请核对后再选择。</span>}
      {!results.length ? (
        <div role="status" className="yec-empty">
          {items.length ? '没有匹配的样本' : '暂无评测样本'}
        </div>
      ) : (
        <div className="yec-list" role="group" aria-label="评测样本" key={page}>
          {results.slice(start, start + pageSize).map((row, i) => (
            <button
              type="button"
              key={invalid ? String(start + i) : row.id}
              disabled={disabled || invalid}
              aria-pressed={!invalid && row.id === active}
              onClick={() => pick(row.id)}
            >
              <span className="yec-number" aria-hidden>
                {!invalid && row.id === active ? <Check size={15} /> : String(start + i + 1).padStart(2, '0')}
              </span>
              <span>
                <b>{row.title || '未命名样本'}</b>
                <small>
                  {row.category || '未分类'} · {row.code?.trim() || row.id}
                </small>
              </span>
              <span className="yec-status">{row.status || '未标记'}</span>
            </button>
          ))}
        </div>
      )}
      {pages > 1 && (
        <div role="group" className="yec-pager" aria-label="样本分页">
          <button
            aria-label="上一页"
            type="button"
            disabled={!page || disabled}
            onClick={() => move(page - 1)}
          >
            <ChevronLeft size={16} aria-hidden />
          </button>
          <small aria-live="polite">
            {page + 1} / {pages}
          </small>
          <button
            aria-label="下一页"
            type="button"
            disabled={page === pages - 1 || disabled}
            onClick={() => move(page + 1)}
          >
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      )}
    </section>
  )
}

function Evidence({ question, reference, answer, onDetail, disabled, recordId }: ReferenceAnswerProps) {
  const [query, search] = useState('')
  const [show, toggle] = useState(true)
  const term = query.trim()
  const complete = !!reference.trim() && !!answer.trim()
  const differs = complete && reference !== answer
  const count = term ? reference.split(term).length + answer.split(term).length - 2 : 0
  return (
    <>
      <div className="yec-question">{question || '暂无问题'}</div>
      <Lookup value={query} update={search} disabled={disabled} label="查找两侧文本" />
      <div className="yec-columns">
        {[reference, answer].map((text, i) => {
          const [before, change, after] = inlineParts(text, i ? reference : answer)
          return (
            <div className="yec-source" key={i}>
              <b>{i ? '候选回答' : '参考答案'}</b>
              <div tabIndex={0} className="yec-text">
                {!text.trim() ? (
                  i ? (
                    '暂无候选回答'
                  ) : (
                    '暂无参考答案'
                  )
                ) : term ? (
                  text.split(term).map((piece, n) => (
                    <span key={n}>
                      {n > 0 && <mark>{term}</mark>}
                      {piece}
                    </span>
                  ))
                ) : differs && show ? (
                  <>
                    {before}
                    {change && <mark data-change="true">{change}</mark>}
                    {after}
                  </>
                ) : (
                  text
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="yec-actions">
        <small role="status">
          {term
            ? '匹配 ' + count + ' 处'
            : !complete
              ? '缺少文本，无法对照'
              : differs
                ? '文本存在差异'
                : '文本完全一致'}
        </small>
        {differs && !term && (
          <button
            className="yec-link"
            disabled={disabled}
            type="button"
            aria-pressed={show}
            onClick={() => toggle(!show)}
          >
            {show ? '隐藏差异' : '显示差异'}
          </button>
        )}
        {onDetail && (
          <button
            className="yec-link"
            type="button"
            disabled={disabled || !recordId}
            onClick={() => onDetail()}
          >
            来源详情
            <ArrowUpRight size={15} aria-hidden />
          </button>
        )}
      </div>
    </>
  )
}

export function ReferenceAnswer(props: ReferenceAnswerProps) {
  const label = props['aria-label'] ?? '参考答案'
  return (
    <section
      className={['yuani-reference-answer', 'yec-panel', props.className].filter(Boolean).join(' ')}
      style={props.style}
      aria-label={label}
    >
      <div className="yec-heading">
        <span className="yec-icon">
          <BookOpenCheck size={19} aria-hidden />
        </span>
        <strong>{label}</strong>
      </div>
      <Evidence key={props.recordId} {...props} />
    </section>
  )
}

// Stable across re-renders, server rendering and both frameworks. Hosts can supply an assigned order.
function reverseOrder(id: string) {
  let order = 0
  for (const char of id) order = (order * 31 + char.codePointAt(0)!) >>> 0
  return order % 2 === 1
}
function Ballot({ question, recordId, answerA, answerB, value, onVote, disabled, swap }: BlindVoteProps) {
  const [pending, choose] = useState('')
  const [error, report] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const previous = useRef('')
  const reverse = swap ?? reverseOrder(recordId)
  const order = reverse ? ['B', 'A'] : ['A', 'B']
  const options = [...order, '平局', '均不合格']
  const names = ['回答一', '回答二', '平局', '均不合格']
  const result = value.trim()
  const valid = !!answerA.trim() && !!answerB.trim() && !!recordId.trim()
  const writable = valid && !!onVote && !result
  useLayoutEffect(() => {
    if (pending)
      panel.current?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus({ preventScroll: true })
    else if (previous.current)
      panel.current
        ?.querySelectorAll<HTMLButtonElement>('[data-vote]')
        [options.indexOf(previous.current)]?.focus({ preventScroll: true })
    previous.current = pending
  }, [pending])
  function reset() {
    choose('')
    report('')
  }
  function commit() {
    if (!writable || disabled || !onVote || !options.includes(pending)) return
    try {
      const issue = onVote(pending)
      if (issue) report(issue)
      else reset()
    } catch (e) {
      report(e instanceof Error && e.message ? e.message : '投票未保存，请稍后重试。')
    }
  }
  return (
    <div
      className="yec-ballot"
      ref={panel}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && pending) {
          e.preventDefault()
          e.stopPropagation()
          reset()
        }
      }}
    >
      <div className="yec-question">{question || '未提供问题'}</div>
      <div className="yec-columns">
        {order.map((key, i) => (
          <div key={i} className="yec-source" data-picked={key === (result || pending)}>
            <b>
              {names[i]}
              {result && options.includes(result) && <span className="yec-reveal"> · 来源 {key}</span>}
            </b>
            <div className="yec-text" tabIndex={0}>
              {(key === 'A' ? answerA : answerB).trim() || '暂无回答'}
            </div>
          </div>
        ))}
      </div>
      {writable ? (
        <div className="yec-chips yec-votes" role="group" aria-label="选择偏好">
          {options.map((key, i) => (
            <button
              type="button"
              data-vote="true"
              key={i}
              disabled={disabled}
              aria-pressed={pending === key}
              onClick={() => {
                report('')
                choose(pending === key ? '' : key)
              }}
            >
              {names[i]}
            </button>
          ))}
        </div>
      ) : (
        <div className="yec-empty" role="status">
          {result
            ? options.includes(result)
              ? '已投票 · ' + (order.includes(result) ? '来源 ' : '') + result
              : '已记录 · ' + result
            : !valid
              ? '缺少样本标识或回答，无法投票'
              : '只读预览'}
        </div>
      )}
      {pending && writable && (
        <div className="yec-confirm" role="group" aria-label="确认偏好">
          <strong>{'已选 · ' + names[options.indexOf(pending)]}</strong>
          <Button data-cancel="true" variant="secondary" onClick={reset} disabled={disabled}>
            取消
          </Button>
          <Button onClick={commit} disabled={disabled}>
            确认投票
          </Button>
          {error && <span role="alert">{error}</span>}
        </div>
      )}
    </div>
  )
}

export function BlindVote(props: BlindVoteProps) {
  const label = props['aria-label'] ?? '双盲投票'
  const token = JSON.stringify([
    props.recordId,
    props.question,
    props.answerA,
    props.answerB,
    props.swap,
    props.value,
    !!props.onVote,
  ])
  return (
    <section
      className={['yuani-blind-vote', 'yec-panel', props.className].filter(Boolean).join(' ')}
      aria-label={label}
      style={props.style}
    >
      <div className="yec-heading">
        <span className="yec-icon">
          <Shuffle size={18} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small>{props.value.trim() ? '已记录偏好' : '确认投票后揭示来源'}</small>
        </div>
      </div>
      <Ballot key={token} {...props} />
    </section>
  )
}
