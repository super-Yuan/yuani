import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePause,
  ListChecks,
  Network,
  Play,
  RotateCcw,
  X,
} from 'lucide-react'
import { Button } from './Elements.tsx'
import { agentState, planTargets } from './agentStatus.ts'

type Base = {
  activeId?: string
  onSelect?: (id: string) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export type AgentPlanItem = {
  id: string
  title: string
  status: string
  owner?: string
  description?: string
}
export type AgentPlanProps = Base & {
  items: readonly AgentPlanItem[]
  onStatusChange?: (id: string, status: string) => void | string | Promise<void | string>
}
export type AgentTeamItem = {
  id: string
  name: string
  task: string
  status: string
}
export type AgentTeamProps = Base & {
  items: readonly AgentTeamItem[]
  filter?: string
  onFilter?: (name: string) => void
}

function Heading({
  label,
  team,
  detail,
  count,
  complete,
}: {
  label: string
  team?: boolean
  detail: string
  count: number
  complete: number
}) {
  const percent = count ? Math.round((100 * complete) / count) : 0
  return (
    <div className="yagt-heading">
      <span className="yagt-mark">
        {team ? <Network size={19} aria-hidden /> : <ListChecks size={20} aria-hidden />}
      </span>
      <span className="yagt-caption">
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
      <span
        className="yagt-gauge"
        role="progressbar"
        aria-label="任务完成度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <svg viewBox="0 0 50 50" aria-hidden>
          <circle cx="25" cy="25" r="22" />
          <circle
            cx="25"
            cy="25"
            r="22"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - percent}
          />
        </svg>
        {percent}%
      </span>
    </div>
  )
}

const size = 5
function pagesOf(length: number) {
  return Math.ceil(length / size)
}
function Pager({
  count,
  page,
  onPage,
  disabled,
  label,
}: {
  count: number
  page: number
  onPage: (page: number) => void
  disabled?: boolean
  label: string
}) {
  if (pagesOf(count) < 2) return null
  return (
    <div className="yagt-pager" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="上一页"
        disabled={disabled || page === 0}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <span aria-live="polite">
        {page + 1} / {pagesOf(count)}
      </span>
      <button
        type="button"
        aria-label="下一页"
        disabled={disabled || page + 1 >= pagesOf(count)}
        onClick={() => onPage(page + 1)}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </div>
  )
}

function Tasks({
  items,
  active,
  pick,
  disabled,
  label,
  team,
}: {
  items: readonly AgentPlanItem[]
  active?: string
  pick: (id: string) => void
  disabled?: boolean
  label: string
  team?: boolean
}) {
  const [position, move] = useState(0)
  const target = items.findIndex((row) => row.id === active)
  useLayoutEffect(() => {
    if (target >= 0) move(Math.floor(target / size))
  }, [active, target])
  const page = Math.max(0, Math.min(position, pagesOf(items.length) - 1))
  if (!items.length)
    return (
      <div className="yagt-empty" role="status">
        {team ? '当前范围没有协作任务' : '暂无计划任务'}
      </div>
    )
  return (
    <div className="yagt-block">
      <ol className="yagt-tasks" aria-label={label} start={page * size + 1}>
        {items.slice(page * size, page * size + size).map((row, i) => {
          const mood = agentState(row.status)
          return (
            <li key={row.id} data-progress={mood}>
              <button
                type="button"
                className="yagt-task"
                aria-pressed={row.id === active}
                disabled={disabled}
                onClick={() => pick(row.id)}
              >
                <span key={mood} className="yagt-node" aria-hidden>
                  {mood === 'done' ? (
                    <Check size={14} strokeWidth={2.5} />
                  ) : mood === 'paused' ? (
                    <CirclePause size={15} />
                  ) : (
                    String(page * size + i + 1).padStart(2, '0')
                  )}
                </span>
                <span className="yagt-caption">
                  <b>{row.title || '未命名任务'}</b>
                  {row.owner && <small>{row.owner}</small>}
                </span>
                <span className="yagt-status">{row.status || '未标记'}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <Pager disabled={disabled} page={page} onPage={move} label="任务分页" count={items.length} />
    </div>
  )
}

function Controls({
  row,
  disabled,
  change,
}: {
  row: AgentPlanItem
  disabled?: boolean
  change: NonNullable<AgentPlanProps['onStatusChange']>
}) {
  const [next, ask] = useState('')
  const [issue, notify] = useState('')
  const [busy, wait] = useState(false)
  const gate = useRef(false)
  const panel = useRef<HTMLDivElement>(null)
  const previous = useRef('')
  useLayoutEffect(() => {
    if (next) panel.current?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus({ preventScroll: true })
    else if (previous.current)
      panel.current
        ?.querySelector<HTMLButtonElement>('[data-destination="' + previous.current + '"]')
        ?.focus({ preventScroll: true })
    previous.current = next
  }, [next])
  const mood = agentState(row.status)
  const options = planTargets(mood)
  if (!options.length)
    return (
      <small>
        {mood === 'human' ? '人工处理中，请先通过人工接管面板交回 AI。' : '未识别的任务状态，仅可查看。'}
      </small>
    )
  function cancel() {
    if (!gate.current) {
      ask('')
      notify('')
    }
  }
  async function commit() {
    if (!options.includes(next) || gate.current || disabled) return
    gate.current = true
    wait(true)
    notify('')
    try {
      const error = await change(row.id, next)
      if (error) notify(error)
      else ask('')
    } catch (e) {
      notify(e instanceof Error && e.message ? e.message : '未能更新状态，请稍后重试。')
    } finally {
      gate.current = false
      wait(false)
    }
  }
  return (
    <div
      className="yagt-controls"
      ref={panel}
      onKeyDown={(e) => {
        if (next && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          cancel()
        }
      }}
    >
      {next ? (
        <div className="yagt-confirm" role="group" aria-label="确认任务状态" aria-busy={busy}>
          <span className="yagt-preview">
            {row.status || '未标记'}
            <ArrowRight size={15} aria-label="改为" />
            <b>{next}</b>
          </span>
          <div className="yagt-actions">
            <Button variant="secondary" data-cancel="true" disabled={busy} onClick={cancel}>
              取消
            </Button>
            <Button loading={busy} disabled={disabled} onClick={commit}>
              确认更新
            </Button>
          </div>
          {issue && <span role="alert">{issue}</span>}
        </div>
      ) : (
        <div className="yagt-actions">
          {options.map((key, i) => (
            <Button
              key={key}
              disabled={disabled}
              variant={i ? 'secondary' : 'primary'}
              data-destination={key}
              onClick={() => ask(key)}
            >
              {key === '待处理' ? (
                <RotateCcw size={15} aria-hidden />
              ) : key === '进行中' ? (
                <Play size={14} aria-hidden />
              ) : key === '已暂停' ? (
                <CirclePause size={15} aria-hidden />
              ) : (
                <Check size={15} aria-hidden />
              )}
              {key === '待处理'
                ? '重新打开'
                : key === '进行中'
                  ? mood === 'paused'
                    ? '继续任务'
                    : '开始任务'
                  : key === '已暂停'
                    ? '暂停任务'
                    : '标为完成'}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

export function AgentPlan({
  items,
  activeId,
  onSelect,
  onStatusChange,
  disabled,
  className,
  style,
  'aria-label': label = '任务计划',
}: AgentPlanProps) {
  const [local, focusTask] = useState('')
  const id = activeId ?? local
  const current =
    items.find((row) => row.id === id) ??
    (activeId === undefined
      ? (items.find((row) => agentState(row.status) === 'running') ?? items[0])
      : undefined)
  const completed = items.filter((row) => agentState(row.status) === 'done').length
  const unique = !!current && !!current.id && items.filter((row) => row.id === current.id).length === 1
  return (
    <section
      className={['yuani-agent-plan', 'yagt-panel', className].filter(Boolean).join(' ')}
      aria-label={label}
      style={style}
    >
      <Heading
        label={label}
        detail={'已完成 ' + completed + ' / ' + items.length + ' 项'}
        count={items.length}
        complete={completed}
      />
      <Tasks
        label="计划任务"
        items={items}
        active={current?.id}
        disabled={disabled}
        pick={(key) => {
          focusTask(key)
          onSelect?.(key)
        }}
      />
      {current && (
        <div className="yagt-detail">
          <div className="yagt-caption" aria-live="polite" key={current.id}>
            <strong>{current.title || '未命名任务'}</strong>
            {current.description && <span>{current.description}</span>}
            <small>{[current.owner, current.status || '未标记'].filter(Boolean).join(' · ')}</small>
          </div>
          {onStatusChange && unique && (
            <Controls
              key={JSON.stringify([
                current.id,
                current.title,
                current.status,
                current.owner,
                current.description,
              ])}
              row={current}
              disabled={disabled}
              change={onStatusChange}
            />
          )}
          {onStatusChange && !unique && <span role="alert">任务标识为空或重复，不能更新状态。</span>}
        </div>
      )}
    </section>
  )
}

type Workload = { name: string; count: number; complete: number; running: number }
function groupTasks(items: readonly AgentTeamItem[]) {
  const groups = new Map<string, Workload>()
  for (const item of items) {
    const owner = groups.get(item.name) ?? { name: item.name, count: 0, complete: 0, running: 0 }
    owner.count++
    const state = agentState(item.status)
    if (state === 'done') owner.complete++
    if (state === 'running') owner.running++
    groups.set(item.name, owner)
  }
  return [...groups.values()]
}

export function AgentTeam({
  items,
  filter,
  onFilter,
  activeId,
  onSelect,
  disabled,
  className,
  style,
  'aria-label': label = '多智能体协作',
}: AgentTeamProps) {
  const [local, pick] = useState('')
  const [person, focusAgent] = useState('')
  const [position, move] = useState(0)
  const name = filter ?? (items.some((row) => row.name === person) ? person : '')
  const groups = groupTasks(items)
  const current = activeId ?? local
  const task = items.find((row) => row.id === current)
  const index = groups.findIndex((row) => row.name === (name || task?.name))
  useLayoutEffect(() => {
    if (index >= 0) move(Math.floor(index / size))
  }, [index, name, current])
  const page = Math.max(0, Math.min(position, pagesOf(groups.length) - 1))
  const rows = items
    .filter((row) => !name || row.name === name)
    .map((row) => ({ id: row.id, title: row.task, owner: row.name || '未分配', status: row.status }))
  function choose(value: string) {
    focusAgent(value)
    onFilter?.(value)
  }
  return (
    <section
      className={['yuani-agent-team', 'yagt-panel', className].filter(Boolean).join(' ')}
      aria-label={label}
      style={style}
    >
      <Heading
        team
        label={label}
        detail={groups.length + ' 组分工 · ' + items.length + ' 项任务'}
        count={items.length}
        complete={items.filter((row) => agentState(row.status) === 'done').length}
      />
      {groups.length > 0 && (
        <div className="yagt-block">
          <div role="group" aria-label="智能体负载" className="yagt-roster">
            {groups.slice(page * size, page * size + size).map((g, i) => (
              <button
                key={g.name}
                className="yagt-member"
                type="button"
                aria-pressed={!!name && name === g.name}
                disabled={disabled || !g.name}
                onClick={() => choose(name === g.name ? '' : g.name)}
              >
                <span className="yagt-avatar" data-index={(page * size + i) % 3} aria-hidden>
                  <Bot size={17} />
                </span>
                <span className="yagt-caption">
                  <b>{g.name || '未分配'}</b>
                  <small>
                    {g.count - g.complete} 项未完成 · {g.running} 项进行中
                  </small>
                  <span className="yagt-meter" aria-hidden>
                    <span style={{ transform: 'scaleX(' + g.complete / g.count + ')' }} />
                  </span>
                </span>
                <span
                  className="yagt-ratio"
                  aria-label={'已完成 ' + g.complete + ' 项，共 ' + g.count + ' 项'}
                >
                  {g.complete}/{g.count}
                </span>
              </button>
            ))}
          </div>
          <Pager label="成员分页" disabled={disabled} page={page} onPage={move} count={groups.length} />
        </div>
      )}
      <div className="yagt-summary">
        <strong aria-live="polite">
          {name || '全部任务'} · {rows.length} 项
        </strong>
        {name && (
          <button type="button" disabled={disabled} onClick={() => choose('')}>
            <X size={14} aria-hidden />
            清除筛选
          </button>
        )}
      </div>
      <Tasks
        key={name}
        team
        items={rows}
        label="协作任务"
        active={current}
        disabled={disabled}
        pick={(key) => {
          pick(key)
          onSelect?.(key)
        }}
      />
    </section>
  )
}
