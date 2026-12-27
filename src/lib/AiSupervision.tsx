import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Crosshair,
  LockKeyhole,
  RotateCcw,
  UserRound,
} from 'lucide-react'
import { agentState, handoffTarget } from './agentStatus.ts'

type SupervisionOptions = {
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

export type AgentTraceItem = {
  id: string
  title: string
  agent?: string
  duration?: number
  status?: string
  detail?: string
}

export type AgentTraceProps = SupervisionOptions & {
  items: readonly AgentTraceItem[]
  activeId?: string
  defaultActiveId?: string
  onSelect?: (id: string) => void
  onLocate?: (id: string) => void
  emptyText?: string
}

function elapsed(ms?: number) {
  return typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 ? ms : undefined
}

function durationLabel(ms?: number) {
  if (ms === undefined) return '未计时'
  if (ms >= 1000) return Number((ms / 1000).toFixed(3)) + ' s'
  return ms > 0 && ms < 0.01 ? '<0.01 ms' : Number(ms.toFixed(2)) + ' ms'
}

function callTone(status = '') {
  const state = agentState(status)
  if (state === 'running') return 'live'
  if (state === 'done') return 'done'
  if (/失败|异常|超时|错误|拒绝|fail|error|timeout/i.test(status)) return 'error'
  if (/进行中|执行中|重试中|运行中|处理中|running|streaming/i.test(status)) return 'live'
  if (/^(通过|已解决|ok|succeeded|complete)$/i.test(status.trim())) return 'done'
  return 'idle'
}

const spanSize = 5

export function AgentTrace({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  onLocate,
  emptyText = '暂无调用记录',
  disabled,
  className,
  style,
  'aria-label': label = '执行追踪',
}: AgentTraceProps) {
  const [current, choose] = useState(defaultActiveId)
  const key = activeId ?? current
  const index = items.findIndex((item) => item.id === key)
  const position = index < 0 && activeId === undefined ? 0 : index
  const active = items[position]
  const start = Math.max(0, Math.floor(position / spanSize) * spanSize)
  let longest = 0
  let timed = 0
  let target = -1
  let total = 0
  for (let i = 0; i < items.length; i++) {
    const time = elapsed(items[i].duration)
    if (time === undefined) continue
    timed++
    total += time
    if (target < 0 || time > longest) {
      longest = time
      target = i
    }
  }
  const selectedMs = elapsed(active?.duration)
  const durationSummary =
    selectedMs === undefined
      ? '本次调用未计时，未纳入耗时比较。'
      : '本次耗时 ' +
        durationLabel(selectedMs) +
        (total > 0 ? '，占已计时调用总耗时的 ' + Number((100 * (selectedMs / total)).toFixed(1)) + '%' : '') +
        '。'
  const locked = disabled || (activeId !== undefined && !onSelect)
  function pick(i: number) {
    if (!items[i] || locked) return
    if (activeId === undefined) choose(items[i].id)
    onSelect?.(items[i].id)
  }
  return (
    <section
      className={['yuani-supervision', 'yuani-agent-trace', className].filter(Boolean).join(' ')}
      aria-label={label}
      style={style}
    >
      <div className="ysv-head">
        <span className="ysv-icon">
          <Activity size={19} aria-hidden />
        </span>
        <div className="ysv-title">
          <strong>{label}</strong>
          <small>
            {items.length} 次调用 · {timed} 次有耗时
          </small>
        </div>
        {target >= 0 && (
          <button
            type="button"
            className="ysv-action"
            disabled={locked}
            onClick={() => pick(target)}
            aria-label="定位最慢调用"
          >
            <Clock3 size={15} aria-hidden />
            最慢 {durationLabel(longest)}
          </button>
        )}
      </div>
      {!items.length ? (
        <div role="status" className="ysv-empty">
          {emptyText}
        </div>
      ) : (
        <>
          <div className="ysv-call-list" role="group" aria-label="调用记录">
            {items.slice(start, start + spanSize).map((item, i) => {
              const ms = elapsed(item.duration)
              const tone = callTone(item.status)
              return (
                <button
                  type="button"
                  className="ysv-call"
                  key={item.id}
                  data-tone={tone}
                  disabled={locked}
                  aria-pressed={start + i === position}
                  onClick={() => pick(start + i)}
                >
                  <span className="ysv-num">{String(start + i + 1).padStart(2, '0')}</span>
                  <span className="ysv-call-title">
                    <strong>{item.title}</strong>
                    {item.agent && <small>{item.agent}</small>}
                  </span>
                  <span className="ysv-tag">
                    {tone === 'error' ? (
                      <CircleAlert size={13} aria-hidden />
                    ) : tone === 'done' ? (
                      <Check size={13} aria-hidden />
                    ) : null}
                    {item.status || '未标记'}
                  </span>
                  <span className="ysv-time">{durationLabel(ms)}</span>
                  <span
                    className="ysv-track"
                    aria-hidden
                    data-missing={ms === undefined ? 'true' : undefined}
                  >
                    {ms !== undefined && (
                      <span style={{ transform: 'scaleX(' + (longest ? ms / longest : 0) + ')' }} />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="ysv-foot">
            <small aria-live="polite">
              {active ? '第 ' + (position + 1) + ' / ' + items.length + ' 次调用' : '当前调用不在列表中'}
            </small>
            <div className="ysv-actions">
              <button
                type="button"
                className="ysv-action"
                disabled={locked || position <= 0}
                aria-label="上一次调用"
                onClick={() => pick(position - 1)}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <button
                type="button"
                className="ysv-action"
                disabled={locked || position >= items.length - 1}
                aria-label="下一次调用"
                onClick={() => pick(position + 1)}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </div>
          </div>
          {active && (
            <div className="ysv-detail" key={active.id} aria-live="polite">
              <div className="ysv-foot">
                <strong>{active.title}</strong>
                {onLocate && (
                  <button
                    type="button"
                    className="ysv-action"
                    disabled={disabled}
                    onClick={() => onLocate(active.id)}
                  >
                    <Crosshair size={15} aria-hidden />
                    定位记录
                  </button>
                )}
              </div>
              <div className="ysv-text">{active.detail || durationSummary}</div>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export type HumanHandoffProps = SupervisionOptions & {
  taskId?: string
  title: string
  owner: string
  agent?: string
  status?: string
  reasonRequired?: boolean
  onChange?: (nextStatus: string, reason: string) => void | Promise<void>
}

export function HumanHandoff({
  title,
  owner,
  agent = 'AI 助手',
  taskId,
  status = '待处理',
  reasonRequired = true,
  onChange,
  disabled,
  className,
  style,
  'aria-label': label = '人工接管',
}: HumanHandoffProps) {
  const state = agentState(status)
  const target = handoffTarget(state)
  const human = state === 'human'
  const action = human ? '交回 AI' : '人工接管'
  const reasonLabel = human ? '交回说明' : '接管原因'
  const allowed = !!onChange && !!target
  const identity = JSON.stringify([taskId, title, owner, agent, status, allowed, disabled])
  const [draft, edit] = useState<string>()
  const [issue, fail] = useState('')
  const [busy, wait] = useState(false)
  const ready = useRef(0)
  const trigger = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const restore = useRef(false)
  const locked = useRef(false)
  const expanded = draft !== undefined
  useLayoutEffect(() => {
    ready.current++
    locked.current = false
    edit(undefined)
    fail('')
    wait(false)
    return () => {
      ready.current++
    }
  }, [identity])
  useLayoutEffect(() => {
    if (expanded) input.current?.focus()
    else if (restore.current) {
      restore.current = false
      trigger.current?.focus({ preventScroll: true })
    }
  }, [expanded])
  function close() {
    restore.current = true
    edit(undefined)
    fail('')
  }
  async function commit() {
    if (!onChange || !target || disabled || locked.current || draft === undefined) return
    const reason = draft.trim()
    if (reasonRequired && !reason) {
      fail('请填写' + reasonLabel)
      input.current?.focus()
      return
    }
    const request = ready.current
    locked.current = true
    restore.current = true
    wait(true)
    fail('')
    try {
      await onChange(target, reason)
      if (request === ready.current) close()
    } catch {
      if (request === ready.current) fail('交接未完成，说明已保留，请重试。')
    } finally {
      if (request === ready.current) {
        locked.current = false
        wait(false)
      }
    }
  }
  return (
    <section
      className={['yuani-supervision', 'yuani-human-handoff', className].filter(Boolean).join(' ')}
      aria-label={label}
      style={style}
    >
      <div className="ysv-head">
        <div className="ysv-title">
          <small>{label}</small>
          <strong>{title}</strong>
        </div>
        <span className="ysv-tag" data-tone={human ? 'active' : callTone(status)} role="status">
          {status || '未标记'}
        </span>
      </div>
      <div className="ysv-flow" data-human={human ? 'yes' : 'no'}>
        <div className="ysv-side">
          <span className="ysv-icon">
            <Bot size={20} aria-hidden />
          </span>
          {agent || 'AI 助手'}
        </div>
        <div className="ysv-lane" aria-hidden>
          <span />
        </div>
        <div className="ysv-side">
          <span className="ysv-icon">
            <UserRound size={19} aria-hidden />
          </span>
          {owner || '人工处理'}
        </div>
      </div>
      {allowed ? (
        <>
          {!expanded && (
            <div className="ysv-foot">
              <small>{human ? '人工处理中，确认后交回 AI。' : '确认接管后，由人工继续处理。'}</small>
              <button
                className="ysv-action ysv-primary"
                type="button"
                ref={trigger}
                disabled={disabled}
                onClick={() => edit('')}
                aria-expanded={false}
              >
                {action}
                {human ? <RotateCcw size={15} aria-hidden /> : <ArrowRight size={15} aria-hidden />}
              </button>
            </div>
          )}
          {expanded && (
            <div
              className="ysv-detail"
              role="group"
              aria-label={'确认' + action}
              aria-busy={busy}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && !busy && !event.nativeEvent.isComposing) {
                  event.stopPropagation()
                  close()
                }
              }}
            >
              <label className="ysv-title">
                <strong>
                  {reasonLabel}
                  {!reasonRequired ? '（可选）' : ''}
                </strong>
                <textarea
                  ref={input}
                  aria-label={reasonLabel}
                  rows={3}
                  maxLength={200}
                  disabled={busy || disabled}
                  aria-required={reasonRequired}
                  aria-invalid={!!issue && !draft.trim()}
                  placeholder={human ? '写明已完成的操作与下一步安排' : '说明需要人工介入的情况'}
                  value={draft}
                  onChange={(event) => {
                    edit(event.currentTarget.value)
                    fail('')
                  }}
                />
              </label>
              {issue && (
                <div className="ysv-error" role="alert">
                  <CircleAlert size={15} aria-hidden />
                  {issue}
                </div>
              )}
              <div className="ysv-foot">
                <small>{draft.length} / 200</small>
                <div className="ysv-actions">
                  <button type="button" className="ysv-action" onClick={close} disabled={busy}>
                    取消
                  </button>
                  <button
                    type="button"
                    className="ysv-action ysv-primary"
                    onClick={commit}
                    disabled={busy || disabled}
                  >
                    {busy ? '提交中…' : '确认' + action}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="ysv-readonly">
          <LockKeyhole size={14} aria-hidden />
          {state === 'done' ? '任务已完成，交接已关闭。' : '仅可查看当前处理状态'}
        </div>
      )}
    </section>
  )
}
