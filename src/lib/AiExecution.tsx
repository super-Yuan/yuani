import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, ChevronDown, CircleAlert, LoaderCircle, RefreshCw, Wrench, X } from 'lucide-react'
import { runToolOperation, ToolTimeout } from './aiOperations.ts'
import { useYuaniLocale } from './localeContext.ts'
import { Button } from './Elements.tsx'

export type AgentStep = {
  id: string
  title: string
  description?: string
  status: 'pending' | 'running' | 'done' | 'error'
  meta?: string
  parallelGroup?: string
  dependsOn?: readonly string[]
  error?: string
}

type ExecutionStyle = { className?: string; style?: CSSProperties; 'aria-label'?: string }

export type AgentStepsProps = ExecutionStyle & {
  items: readonly AgentStep[]
  selectedId?: string
  onSelect?: (id: string) => void
  compact?: boolean
  onRetry?: (id: string) => void
  disabled?: boolean
}

const statuses = {
  pending: '待执行',
  running: '执行中',
  done: '已完成',
  error: '执行失败',
  confirm: '待确认',
  rejected: '已拒绝',
}

export function AgentSteps({
  items,
  selectedId,
  onSelect,
  compact,
  onRetry,
  disabled,
  className,
  style,
  'aria-label': label = '执行步骤',
}: AgentStepsProps) {
  const [local, select] = useState('')
  const list = useRef<HTMLOListElement>(null)
  const lookup = new Map(items.map((item) => [item.id, item]))
  function focusStep(id: string) {
    if (selectedId === undefined) select(id)
    const index = items.findIndex((item) => item.id === id)
    list.current?.querySelectorAll<HTMLElement>('.yae-step')[index]?.focus()
    onSelect?.(id)
  }
  return (
    <ol
      ref={list}
      aria-label={label}
      className={['yuani-agent-steps', className].filter(Boolean).join(' ')}
      style={style}
      data-compact={!!compact}
    >
      {!items.length && <li className="yae-empty">等待执行事件</li>}
      {items.map(({ id, title, description, status, meta, parallelGroup, dependsOn = [], error }, index) => {
        const prerequisites = [...new Set(dependsOn)]
        const blocked = prerequisites.filter((key) => lookup.get(key)?.status !== 'done')
        const parallel =
          parallelGroup && items.some((item) => item.id !== id && item.parallelGroup === parallelGroup)
        const selected = (selectedId ?? local) === id
        const content = (
          <>
            <span className="yae-marker" aria-hidden="true" key={status}>
              {status === 'done' ? (
                <Check size={14} />
              ) : status === 'running' ? (
                <LoaderCircle className="yae-spin" size={15} />
              ) : status === 'error' ? (
                <X size={14} />
              ) : (
                index + 1
              )}
            </span>
            <span className="yae-content">
              <span className="yae-title">{title}</span>
              {parallelGroup && (
                <span className="yae-group">
                  {parallel ? '并行 · ' : ''}
                  {parallelGroup}
                </span>
              )}
              {description && !compact && <span className="yae-desc">{description}</span>}
            </span>
            <span className="yae-extra">
              <span className="yae-state">
                {status === 'pending' && blocked.length ? '等待依赖' : statuses[status]}
              </span>
              {meta && !compact && <span className="yae-meta">{meta}</span>}
            </span>
          </>
        )
        return (
          <li
            key={id}
            data-status={status}
            data-parallel={parallel || undefined}
            data-selected={selected}
            data-yuani-ai={status === 'running' ? 'scan' : selected ? 'link' : undefined}
          >
            {onSelect ? (
              <button
                type="button"
                className="yae-step"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => {
                  if (selectedId === undefined) select(id)
                  onSelect(id)
                }}
              >
                {content}
              </button>
            ) : (
              <div className="yae-step" tabIndex={-1} aria-current={selected ? 'step' : undefined}>
                {content}
              </div>
            )}
            {!!prerequisites.length && (
              <div className="yae-links">
                <span>依赖</span>
                {prerequisites.map((key) => (
                  <button
                    type="button"
                    key={key}
                    className="yae-link"
                    data-blocked={blocked.includes(key)}
                    disabled={disabled || !lookup.has(key)}
                    onClick={() => focusStep(key)}
                  >
                    {lookup.get(key)?.title ?? key} ·{' '}
                    {lookup.has(key) ? statuses[lookup.get(key)!.status] : '未找到'}
                  </button>
                ))}
              </div>
            )}
            {status === 'error' && (error || onRetry) && (
              <div className="yae-links yae-problem">
                          {onRetry && (
                  <button
                    type="button"
                    className="yae-link"
                    disabled={disabled || !!blocked.length}
                    onClick={() => onRetry(id)}
                  >
                    <RefreshCw size={13} aria-hidden />
                    重试此步
                  </button>
                )}
                {!!blocked.length && onRetry && <span>请先完成依赖项</span>}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

type ToolResponse = string | void | Promise<string | void>
type ToolOperation = (signal: AbortSignal) => unknown
type SubmitTool = (task: ToolOperation, done?: () => void) => Promise<void>

export type ToolCallProps = ExecutionStyle & {
  timeoutMs?: number
  onTimeout?: () => void
  validateParams?: (params: Record<string, unknown>, signal: AbortSignal) => ToolResponse
  name: string
  description?: string
  status: 'confirm' | 'running' | 'done' | 'error' | 'rejected'
  params?: Record<string, unknown>
  result?: string | Record<string, unknown> | readonly unknown[]
  risk?: string
  onParamsChange?: (params: Record<string, unknown>, signal: AbortSignal) => ToolResponse
  batch?: readonly ToolAuthorization[]
  onAuthorize?: (ids: string[], signal: AbortSignal) => ToolResponse
  onConfirm?: ToolOperation
  onReject?: ToolOperation
  onRetry?: ToolOperation
  onCancel?: ToolOperation
  confirmLabel?: string
  defaultExpanded?: boolean
  disabled?: boolean
}

function parameterText(value: unknown): string {
  if (typeof value === 'string') return value || '（空字符串）'
  try {
    return JSON.stringify(value) ?? '—'
  } catch {
    return '无法预览该参数'
  }
}

export type ToolAuthorization = { id: string; name: string; risk?: string; params?: Record<string, unknown> }
function ToolQueue({
  batch,
  disabled,
  onAuthorize,
  submit,
  reset,
}: {
  submit: SubmitTool
  reset: () => void
  batch: readonly ToolAuthorization[]
  disabled?: boolean
  onAuthorize?: ToolCallProps['onAuthorize']
}) {
  const [selected, set] = useState<string[]>([])
  const [checking, check] = useState(false)
  const invalid =
    batch.some((item) => !item.id.trim()) || new Set(batch.map((item) => item.id)).size !== batch.length
  const locked = disabled || invalid || !onAuthorize
  const chosen = batch.filter((item) => selected.includes(item.id))
  function change(next: string[]) {
    set(next)
    reset()
  }
  return (
    <div className="yae-queue">
      <div className="yae-inline">
        <strong>{checking ? '核对授权范围' : '选择待授权工具'}</strong>
        <small role="status">
          已选 {chosen.length} / {batch.length}
        </small>
        {!checking && !!batch.length && (
          <button
            type="button"
            className="yae-link"
            disabled={locked}
            onClick={() => change(chosen.length === batch.length ? [] : batch.map((item) => item.id))}
          >
            {chosen.length === batch.length ? '取消全选' : '全选'}
          </button>
        )}
      </div>
      {!batch.length ? (
        <div className="yae-desc">暂无待授权工具</div>
      ) : invalid ? (
        <div role="alert">工具标识为空或重复，无法授权。</div>
      ) : (
        (checking ? chosen : batch).map(({ id, name, risk, params }) => (
          <button
            key={id}
            type="button"
            className="yae-choose"
            aria-pressed={selected.includes(id)}
            disabled={locked || checking}
            onClick={() =>
              change(selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id])
            }
          >
            <span className="yae-tick" aria-hidden="true">
              {selected.includes(id) && <Check size={14} />}
            </span>
            <span>
              <strong>{name}</strong>
              <small>{id}</small>
              {params && <span className="yae-raw">{parameterText(params)}</span>}
              {risk && <span className="yae-risk">{risk}</span>}
            </span>
          </button>
        ))
      )}

      {onAuthorize && !!batch.length && (
        <div className="yae-actions">
          {checking && (
            <Button
              type="button"
              variant="secondary"
              disabled={disabled}
              onClick={() => {
                check(false)
                reset()
              }}
            >
              返回修改
            </Button>
          )}
          <Button
            type="button"
            disabled={locked || !chosen.length}
            onClick={() => {
              if (!checking) {
                check(true)
                return
              }
              const ids = chosen.map(item => item.id)
              void submit(signal => onAuthorize(ids, signal), () => {
                check(false)
                change([])
              })
            }}
          >
            {checking ? '确认授权' : '核对授权'} · {chosen.length} 项
          </Button>
        </div>
      )}
    </div>
  )
}

function parameterJson(value: unknown) {
  try {
    return JSON.stringify(value, null, 2) ?? ''
  } catch {
    return ''
  }
}

export function ToolCall(props: ToolCallProps) {
  const scope = parameterJson([props.name, props.status === 'running' ? 'confirm' : props.status, props.params, props.risk, props.batch])
  return <ToolUnit {...props} key={scope} />
}

function ToolUnit({
  name,
  description,
  status,
  params,
  result,
  risk,
  batch,
  onAuthorize,
  onParamsChange,
  validateParams,
  timeoutMs = 0,
  onTimeout,
  onConfirm,
  onReject,
  onRetry,
  onCancel,
  confirmLabel = '确认执行',
  defaultExpanded = true,
  disabled: blocked,
  className,
  style,
  'aria-label': label,
}: ToolCallProps) {
  const uid = useId()
  const [expanded, show] = useState(defaultExpanded)
  const fields = Object.entries(params ?? {})
  const [draft, edit] = useState<string | null>(null)
  const [validation, fail] = useState('')
  const [approved, accept] = useState(false)
  const { t } = useYuaniLocale()
  const job = useRef<AbortController | null>(null)
  const [submitting, lock] = useState(false)
  const [issue, report] = useState('')
  const disabled = blocked || submitting
  const timeout = useRef(onTimeout)
  useLayoutEffect(() => { timeout.current = onTimeout }, [onTimeout])
  useLayoutEffect(() => () => {
    const previous = job.current
    job.current = null
    previous?.abort()
  }, [])
  // A host may instead switch status to running and finish the operation externally.
  useLayoutEffect(() => {
    if (status !== 'running' || submitting || issue || !(timeoutMs > 0) || !Number.isFinite(timeoutMs)) return
    const timer = setTimeout(() => {
      report(t('操作超时，请核对执行结果'))
      timeout.current?.()
    }, Math.min(timeoutMs, 2147483647))
    return () => clearTimeout(timer)
  }, [status, submitting, issue, timeoutMs])
  async function submit(task: ToolOperation, done?: () => void) {
    if (job.current || blocked) return
    const controller = new AbortController()
    job.current = controller
    report('')
    lock(true)
    try {
      const message = await runToolOperation(controller, timeoutMs, task)
      if (job.current !== controller) return
      if (typeof message === 'string' && message) report(message)
      else done?.()
    } catch (error) {
      if (job.current !== controller) return
      if (error instanceof ToolTimeout) {
        report(t('操作超时，请核对执行结果'))
        timeout.current?.()
      } else report((error instanceof Error && error.message) || t('操作失败，请重试'))
    } finally {
      if (job.current === controller) {
        job.current = null
        lock(false)
      }
    }
  }
  function cancel() {
    const pendingJob = job.current
    job.current = null
    pendingJob?.abort()
    lock(false)
    if (onCancel) void submit(onCancel)
  }
  function checked(values: Record<string, unknown>, action: ToolOperation): ToolOperation {
    return async signal => {
      if (validateParams) {
        const message = await validateParams(values, signal)
        if (message || signal.aborted) return message
      }
      return action(signal)
    }
  }
  function save() {
    let parsed
    try {
      parsed = JSON.parse(draft ?? '', (name, value) => {
        if (
          ['__proto__', 'constructor', 'prototype'].includes(name) ||
          (typeof value === 'number' && !Number.isFinite(value))
        )
          throw Error()
        return value
      })
      if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw Error()
    } catch {
      fail('请输入有效的 JSON 对象，检查字段名称和数值。')
      return
    }
    void submit(checked(parsed, signal => onParamsChange?.(parsed, signal)), () => {
      edit(null)
      fail('')
      accept(false)
    })
  }
  const pending = status === 'confirm'
  const busy = status === 'running'
  const failed = status === 'error'
  return (
    <section
      className={['yuani-tool-call', className].filter(Boolean).join(' ')}
      aria-label={label ?? '工具调用 · ' + name}
      aria-busy={submitting}
      data-pending={submitting || undefined}
      data-status={status}
      data-yuani-ai={submitting || busy ? 'scan' : pending ? 'confirm' : undefined}
      style={style}
    >
      <div className="yae-heading">
        <span className="yae-icon" key={status} aria-hidden="true">
          {busy || submitting ? (
            <LoaderCircle size={18} className="yae-spin" />
          ) : failed ? (
            <CircleAlert size={18} />
          ) : status === 'done' ? (
            <Check size={18} />
          ) : status === 'rejected' ? (
            <X size={18} />
          ) : (
            <Wrench size={17} />
          )}
        </span>
        <strong>{name}</strong>
        <span className="yae-state" role="status">
          {submitting ? t('正在提交') : statuses[status]}
        </span>
      </div>
      {description && <div className="yae-desc">{description}</div>}
      {risk && (
        <div className="yae-risk">
          <CircleAlert size={15} aria-hidden />
          风险提示 · {risk}
        </div>
      )}
      {pending &&
        !batch &&
        onParamsChange &&
        (draft === null ? (
          <div className="yae-inline">
            <button
              type="button"
              className="yae-link"
              disabled={disabled}
              onClick={() => {
                report('')
                edit(parameterJson(params ?? {}))
                accept(false)
              }}
            >
              编辑参数
            </button>
          </div>
        ) : (
          <div className="yae-editor">
            <textarea
              aria-label="工具参数 JSON"
              disabled={disabled}
              spellCheck={false}
              value={draft}
              onChange={(e) => {
                report('')
                edit(e.currentTarget.value)
                fail('')
              }}
            />
            {validation && <div role="alert">{validation}</div>}
            <div className="yae-actions">
              <Button
                type="button"
                disabled={disabled}
                variant="secondary"
                onClick={() => {
                  report('')
                  edit(null)
                  fail('')
                }}
              >
                取消编辑
              </Button>
              <Button type="button" disabled={disabled} onClick={save}>
                保存参数
              </Button>
            </div>
          </div>
        ))}
      {pending && batch && <ToolQueue submit={submit} reset={() => report('')} batch={batch} onAuthorize={onAuthorize} disabled={disabled} />}
      {fields.length > 0 && draft === null && (
        <div className="yae-params">
          <button
            type="button"
            className="yae-disclosure"
            aria-controls={uid}
            disabled={disabled}
            aria-expanded={expanded}
            onClick={() => show(!expanded)}
          >
            <span>调用参数</span>
            <span>{fields.length} 项</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          <div id={uid} className="yae-fields" aria-hidden={!expanded}>
            <dl>
              {fields.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{parameterText(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
      {result && (
        <div className="yae-result" role={failed ? 'alert' : 'status'} key={status}>
          {typeof result === 'string' ? (
            result
          ) : (
            <details className="yae-object" open>
              <summary>
                执行结果 ·{' '}
                {Array.isArray(result) ? result.length + ' 项' : Object.keys(result).length + ' 个字段'}
              </summary>
              <pre>{parameterJson(result) || '无法预览结果'}</pre>
            </details>
          )}
        </div>
      )}
      {issue && <div className="yae-issue" role="alert"><CircleAlert size={15} aria-hidden />{issue}</div>}
      {((pending && draft === null && ((onConfirm && !batch) || onReject)) ||
        (busy && onCancel) ||
        (failed && onRetry)) && (
        <div className="yae-actions">
          {pending && onReject && (
            <Button type="button" variant="secondary" disabled={disabled} onClick={() => void submit(onReject)}>
              拒绝
            </Button>
          )}
          {pending && onConfirm && !batch && (
            <Button
              type="button"
              disabled={disabled}
              onClick={() => {
                if (risk && !approved) {
                  accept(true)
                  return
                }
                accept(false)
                void submit(checked(params ?? {}, onConfirm))
              }}
            >
              {risk && approved ? '已知风险，确认执行' : issue && !risk ? '重试' : confirmLabel}
            </Button>
          )}
          {busy && onCancel && (
            <Button type="button" variant="secondary" disabled={blocked} onClick={cancel}>
              停止执行
            </Button>
          )}
          {failed && onRetry && (
            <Button type="button" disabled={disabled} onClick={() => void submit(checked(params ?? {}, onRetry))}>
              <RefreshCw size={14} aria-hidden />
              重试
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
