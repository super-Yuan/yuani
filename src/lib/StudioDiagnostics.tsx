import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  CircleCheck,
  CirclePause,
  CircleX,
  FlaskConical,
  GitCompareArrows,
  History,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { Select } from './Select.tsx'
import { chainLabel, ruleLabel, transformLabel } from './visualInstructions.ts'
import { bindingActions, controlLabel, isPrivate, type PageBinding } from './bindings.ts'
import { regionFor, regionLabels, workspaceLabels, type PagePlan } from './pagePlan.ts'
import type { Dataset } from './tabular.ts'

type Base = {
  plan: PagePlan
  selectedId?: string
  onSelect?: (id: string) => void
  data?: Dataset
  disabled?: boolean
}

export type RuntimeState = { id: string; count: number; selected?: number; filters: string[] }
export type PausedAction = {
  source: string
  action: string
  target: string
  index?: number
  matched: boolean
}
export type ScenarioStep = { source: string; index: number; action: 'select' | 'filter'; target: string }
export type ScenarioResult = { passed: boolean; message: string }
export type PlanVersion = { id: string; label: string; plan: PagePlan }
type CapturedState = ReturnType<typeof snapshot>
export type StateInspectorProps = Base & {
  states?: RuntimeState[]
  initialSnapshot?: CapturedState
  onSnapshotChange?: (value: CapturedState | undefined) => void
}
export type BreakpointDebuggerProps = Base & {
  breakpoints?: string[]
  onBreakpointsChange?: (ids: string[]) => void
  paused?: PausedAction
  onResume?: (proceed: boolean) => void
}
export type ScenarioRunnerProps = Base & {
  initialSteps?: ScenarioStep[]
  onStepsChange?: (steps: ScenarioStep[]) => void
  onRun?: (step: ScenarioStep) => Promise<ScenarioResult>
}
export type VersionCompareProps = Base & {
  versions?: PlanVersion[]
  onRestore?: (id: string) => void
}
type Option = [string, string]
function label(plan: PagePlan, id: string) {
  const binding = plan.bindings.find((b) => b.id === id)
  return binding
    ? (binding.label || controlLabel(binding.component, binding.mode)) + ' · ' + binding.id
    : id === 'page'
      ? '全页'
      : id === 'table'
        ? '主表'
        : id
}
function targets(plan: PagePlan, except?: string): Option[] {
  return [
    ['page', '全页'],
    ['table', '主表'],
    ...plan.bindings.filter((b) => b.id !== except).map((b): Option => [b.id, label(plan, b.id)]),
  ]
}
function allowed(plan: PagePlan) {
  return plan.bindings.filter(
    (b): b is PageBinding & { action: 'filter' | 'select' } =>
      b.component !== 'FilterBuilder' && (b.action === 'filter' || b.action === 'select'),
  )
}
function useObject(props: Base) {
  const [local, choose] = useState<{ base?: string; id: string }>()
  const current = local && local.base === props.selectedId ? local.id : undefined
  const id = props.onSelect ? (props.selectedId ?? current) : (current ?? props.selectedId)
  function pick(id: string) {
    if (props.disabled) return
    choose({ base: props.selectedId, id })
    props.onSelect?.(id)
  }
  return {
    id:
      id && ['table', 'page', ...props.plan.bindings.map((b) => b.id)].includes(id)
        ? id
        : (props.plan.bindings[0]?.id ?? 'table'),
    pick,
  }
}
function choices(plan: PagePlan): Option[] {
  return targets(plan)
}
function cols(plan: PagePlan, data?: Dataset) {
  return plan.fields.filter((f) => !isPrivate(f) && data?.columns.includes(f.name)).map((f) => f.name)
}
function read(data: Dataset | undefined, index: number | undefined, name: string) {
  const col = data?.columns.indexOf(name) ?? -1
  return index === undefined || col < 0 ? '' : (data?.rows[index]?.[col] ?? '')
}
function SelectField({
  title,
  value,
  items,
  set,
  disabled,
}: {
  title: string
  value: string
  items: Option[]
  set: (v: string) => void
  disabled?: boolean
}) {
  return (
    <div className="ysd-field">
      <span>{title}</span>
      <Select
        aria-label={title}
        value={value}
        disabled={disabled || !items.length}
        onChange={(e) => set(e.currentTarget.value)}
      >
        {!items.some(([v]) => v === value) && (
          <option disabled value={value}>
            {items.length ? '请重新选择' : '暂无可选项'}
          </option>
        )}
        {items.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </Select>
    </div>
  )
}
function Title({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return (
    <header className="ysd-heading">
      <span>{icon}</span>
      <strong>{title}</strong>
      <small>{hint}</small>
    </header>
  )
}
function Pair({ before, after }: { before: string; after: string }) {
  return (
    <div className="ysd-pair">
      <del>{before || '空'}</del>
      <ArrowRight size={13} aria-hidden />
      <ins>{after || '空'}</ins>
    </div>
  )
}
function Flow({
  plan,
  source,
  action,
  target,
}: {
  plan: PagePlan
  source: string
  action: string
  target: string
}) {
  return (
    <div className="ysd-flow">
      <span>{label(plan, source)}</span>
      <ArrowRight size={13} aria-hidden />
      <b>
        {Object.hasOwn(bindingActions, action)
          ? bindingActions[action as keyof typeof bindingActions]
          : action}
      </b>
      <ArrowRight size={13} aria-hidden />
      <span>{label(plan, target)}</span>
    </div>
  )
}
function snapshot(props: StateInspectorProps, id: string) {
  const { states, plan, data } = props
  const state = states?.find((s) => s.id === id)
  const values = cols(plan, data).map((name) => [name, read(data, state?.selected, name)] as const)
  return {
    id,
    count: state ? state.count : states ? '—' : (data?.rows.length ?? '—'),
    selected: state?.selected === undefined ? '未选中' : '第 ' + (state.selected + 1) + ' 条',
    filters:
      state?.filters
        .filter((f) => !plan.fields.some((field) => field.name === f && isPrivate(field)))
        .join('、') || '无',
    values: Object.fromEntries(values),
  }
}

export function StateInspector(props: StateInspectorProps) {
  const { plan, states, disabled, data } = props
  const { id, pick } = useObject(props)
  const [base, freeze] = useState<CapturedState | undefined>(props.initialSnapshot)
  const [only, filter] = useState(false)
  const [term, search] = useState('')
  const now = snapshot(props, id)
  const prior = base?.id === id ? base : undefined
  const keys = Array.from(new Set([...Object.keys(now.values), ...Object.keys(prior?.values ?? {})]))
  const fields = keys
    .filter((name) => !prior || !only || prior.values[name] !== now.values[name])
    .filter((name) => name.toLowerCase().includes(term.trim().toLowerCase()))
  const changed = keys.filter((key) => prior && prior.values[key] !== now.values[key]).length
  const indicators = [
    ['count', '可见记录'],
    ['selected', '选中原行'],
    ['filters', '生效字段'],
  ] as const
  return (
    <section
      className="yuani-studio-diagnostics"
      data-diagnostics="StateInspector"
      aria-label="运行状态检查器"
    >
      <Title
        icon={<Activity size={18} aria-hidden />}
        title="运行状态"
        hint={states?.length ? '实时追踪' : '数据概况'}
      />
      <div className="ysd-body">
        <SelectField
          title="检查对象"
          disabled={disabled}
          value={id}
          items={choices(plan)}
          set={(value) => {
            pick(value)
            search('')
            filter(false)
          }}
        />
        <div className="ysd-stats" aria-live="polite">
          {indicators.map(([key, title]) => (
            <div key={key}>
              <small>{title}</small>
              {prior && prior[key] !== now[key] ? (
                <Pair before={String(prior[key])} after={String(now[key])} />
              ) : (
                <strong key={now[key]}>{now[key]}</strong>
              )}
            </div>
          ))}
        </div>
        <div className="ysd-row">
          <button
            type="button"
            className="ysd-button"
            disabled={disabled || (!states?.length && !data)}
            onClick={() => {
              freeze(prior ? undefined : now)
              props.onSnapshotChange?.(prior ? undefined : now)
              filter(false)
            }}
          >
            {prior ? <X size={14} aria-hidden /> : <Camera size={14} aria-hidden />}
            {prior ? '清除快照' : '固定快照'}
          </button>
          {prior ? (
            <button
              type="button"
              className="ysd-button"
              disabled={disabled}
              aria-pressed={only}
              onClick={() => filter(!only)}
            >
              只看变化 · {changed}
            </button>
          ) : (
            <small>{keys.length} 个公开字段</small>
          )}
        </div>
        {keys.length > 6 && (
          <input
            type="search"
            className="ysd-input"
            disabled={disabled}
            aria-label="查找状态字段"
            placeholder="查找字段…"
            value={term}
            onChange={(event) => search(event.currentTarget.value)}
          />
        )}
        <div className="ysd-list" aria-label="当前记录字段">
          {fields.map((name) => {
            const diff = !!prior && prior.values[name] !== now.values[name]
            return (
              <div className="ysd-value" key={name} data-updated={diff}>
                <small>{name}</small>
                {diff ? (
                  <Pair before={prior.values[name]} after={now.values[name]} />
                ) : (
                  <b key={now.values[name]}>{now.values[name] || '—'}</b>
                )}
              </div>
            )
          })}
          {!fields.length && (
            <small className="ysd-empty">
              {prior && only && !changed
                ? '与快照中的字段一致。'
                : term
                  ? '没有匹配的字段。'
                  : '暂无可显示的公开字段。'}
            </small>
          )}
        </div>
        {!states?.some((s) => s.id === id) && (
          <small>等待当前对象的运行状态。请在试运行中操作对应组件。</small>
        )}
      </div>
    </section>
  )
}

export function BreakpointDebugger(props: BreakpointDebuggerProps) {
  const { plan, paused, onResume, onBreakpointsChange, disabled } = props
  const [saved, setSaved] = useState<string[]>([])
  const { id, pick } = useObject(props)
  const sources = allowed(plan)
  const active = Array.from(new Set(props.breakpoints ?? saved)).filter((key) =>
    sources.some((b) => b.id === key),
  )
  function change(value: string[]) {
    if (disabled) return
    setSaved(value)
    onBreakpointsChange?.(value)
  }
  const binding = sources.find((b) => b.id === paused?.source)
  const field = binding && cols(plan, props.data).includes(binding.field) ? binding.field : ''
  const sample = field && read(props.data, paused?.index, field)
  return (
    <section
      className="yuani-studio-diagnostics"
      data-diagnostics="BreakpointDebugger"
      aria-label="断点调试器"
    >
      <Title title="断点调试" icon={<CirclePause size={18} aria-hidden />} hint={active.length + ' 个断点'} />
      <div className="ysd-body">
        {paused ? (
          <div className="ysd-pause" role="status">
            <div className="ysd-row">
              <strong>
                <Pause size={14} aria-hidden /> 已暂停
              </strong>
              <span className="ysd-badge" data-kind={paused.matched ? 'ok' : 'warn'}>
                {paused.matched ? '条件满足' : '条件未满足'}
              </span>
            </div>
            <Flow plan={plan} source={paused.source} action={paused.action} target={paused.target} />
            <small>
              {paused.index === undefined ? '未指定原行' : '原表第 ' + (paused.index + 1) + ' 条'}
              {field ? ' · ' + field + '　' + (sample || '—') : ''}
            </small>
            <div className="ysd-actions">
              <button
                type="button"
                disabled={disabled || !onResume}
                className="ysd-button ysd-primary"
                onClick={() => onResume?.(true)}
              >
                <Play size={14} aria-hidden />
                继续执行
              </button>
              <button
                type="button"
                disabled={disabled || !onResume}
                className="ysd-button"
                onClick={() => onResume?.(false)}
              >
                <SkipForward size={14} aria-hidden />
                跳过事件
              </button>
            </div>
          </div>
        ) : (
          <div className="ysd-wait" role="status">
            <span aria-hidden />
            {active.length ? '等待触发已设断点的组件' : '选择事件源，在执行前暂停。'}
          </div>
        )}
        <div className="ysd-row">
          <button
            type="button"
            className="ysd-button"
            disabled={disabled || active.length === sources.length}
            onClick={() => change(sources.map((b) => b.id))}
          >
            全部启用
          </button>
          <button
            type="button"
            className="ysd-button"
            disabled={disabled || !active.length}
            onClick={() => change([])}
          >
            清空断点
          </button>
        </div>
        <div className="ysd-list">
          {sources.map((b) => {
            const on = active.includes(b.id)
            return (
              <div className="ysd-source" key={b.id} data-focus={id === b.id}>
                <button
                  type="button"
                  className="ysd-point"
                  aria-pressed={on}
                  aria-label={'断点 · ' + label(plan, b.id)}
                  disabled={disabled}
                  onClick={() => change(on ? active.filter((k) => k !== b.id) : [...active, b.id])}
                >
                  <span />
                </button>
                <button type="button" className="ysd-to" disabled={disabled} onClick={() => pick(b.id)}>
                  <b>
                    {label(plan, b.id)}
                    <ArrowUpRight size={13} aria-hidden />
                  </b>
                  <small>
                    {bindingActions[b.action]} → {label(plan, b.target)}
                  </small>
                </button>
              </div>
            )
          })}
          {!sources.length && <span className="ysd-empty">请添加能筛选或选中记录的组件。</span>}
        </div>
        <small>断点只拦截筛选和选中。跳过后保留当前结果，继续时仍按原条件判断。</small>
      </div>
    </section>
  )
}

// Keep the event expectation separate from the current binding. Editing a
// binding later must not silently rewrite the regression test that covers it.
function initialStep(plan: PagePlan, source?: string, index = 0): ScenarioStep {
  const sources = allowed(plan)
  const binding = sources.find((b) => b.id === source) ?? sources[0]
  return {
    source: binding?.id ?? '',
    action: binding?.action ?? 'filter',
    target: binding?.target ?? 'page',
    index,
  }
}
function recordTitle(props: Base, source: string, index: number) {
  const fields = cols(props.plan, props.data)
  const field = props.plan.bindings.find((b) => b.id === source)?.field
  const titles = Array.from(new Set([field, fields[0]]))
    .flatMap((name) => (name && fields.includes(name) ? [read(props.data, index, name)] : []))
    .filter(Boolean)
  return '第 ' + (index + 1) + ' 条' + (titles.length ? ' · ' + titles.join(' / ').slice(0, 80) : '')
}
function rowsFor(props: Base, step: ScenarioStep, term: string): Option[] {
  const rows = props.data?.rows ?? []
  const list: Option[] = []
  if (Number.isInteger(step.index) && rows[step.index])
    list.push([String(step.index), recordTitle(props, step.source, step.index)])
  const filter = term.trim().toLowerCase()
  const fields = cols(props.plan, props.data)
  const source = props.plan.bindings.find((b) => b.id === step.source)?.field
  const colsToSearch = Array.from(new Set([source, fields[0]])).flatMap((n) =>
    n && fields.includes(n) ? [props.data!.columns.indexOf(n)] : [],
  )
  for (let i = 0; i < rows.length && list.length < 60; i++) {
    if (i === step.index) continue
    if (
      filter &&
      String(i + 1) !== filter &&
      !colsToSearch.some((c) => rows[i][c]?.toLowerCase().includes(filter))
    )
      continue
    list.push([String(i), recordTitle(props, step.source, i)])
  }
  return list
}
function canRun(props: ScenarioRunnerProps, step: ScenarioStep) {
  return (
    !!props.data?.rows[step.index] &&
    allowed(props.plan).some((b) => b.id === step.source) &&
    targets(props.plan, step.source).some(([id]) => id === step.target)
  )
}

export function ScenarioRunner(props: ScenarioRunnerProps) {
  const { plan, data, disabled, onRun } = props
  const { id, pick } = useObject(props)
  const sources = allowed(plan)
  const [steps, updateSteps] = useState<ScenarioStep[]>(() =>
    props.initialSteps?.length ? props.initialSteps.slice(0, 24) : [initialStep(plan, id)],
  )
  function store(next: ScenarioStep[]) {
    updateSteps(next)
    props.onStepsChange?.(next)
  }
  const [active, focus] = useState(0)
  const [term, search] = useState('')
  const [running, run] = useState<number>()
  const [results, report] = useState<Record<number, ScenarioResult>>({})
  const epoch = useRef(0)
  const executing = running !== undefined
  const locked = disabled || executing
  const step = steps[active]
  const count = Object.keys(results).length
  const passed = Object.values(results).filter((msg) => msg.passed).length
  useEffect(() => {
    report({})
    run(undefined)
    return () => {
      epoch.current++
    }
  }, [plan, data?.rows.length])
  function choose(index: number) {
    if (locked) return
    focus(index)
    search('')
    if (sources.some((b) => b.id === steps[index].source)) pick(steps[index].source)
  }
  function edit(next: ScenarioStep) {
    if (locked) return
    store(steps.map((item, i) => (i === active ? next : item)))
    report((prev) => {
      const updated = { ...prev }
      delete updated[active]
      return updated
    })
  }
  function add() {
    if (locked || steps.length >= 24) return
    const index = (step.index + 1) % (data?.rows.length || 1)
    const start = initialStep(plan, id, index)
    store([...steps, start])
    focus(steps.length)
    search('')
  }
  function discard() {
    if (locked) return
    const next = steps.filter((_, i) => i !== active)
    const nextIndex = Math.min(active, next.length - 1)
    store(next)
    focus(nextIndex)
    search('')
    report({})
    pick(next[nextIndex].source)
  }
  async function execute(indices: number[]) {
    if (locked || !onRun) return
    const turn = ++epoch.current
    report((old) => Object.fromEntries(Object.entries(old).filter(([key]) => !indices.includes(Number(key)))))
    for (const i of indices) {
      if (turn !== epoch.current) return
      run(i)
      const current = steps[i]
      let result: ScenarioResult
      if (!canRun(props, current)) result = { passed: false, message: '记录、来源组件或目标已失效。' }
      else {
        try {
          result = await onRun({ ...current })
        } catch {
          result = { passed: false, message: '执行中断，请检查数据与联动权限。' }
        }
      }
      if (turn !== epoch.current) return
      report((prev) => ({ ...prev, [i]: result }))
    }
    run(undefined)
  }
  function stop() {
    epoch.current++
    run(undefined)
  }
  return (
    <section className="yuani-studio-diagnostics" data-diagnostics="ScenarioRunner" aria-label="联动测试台">
      <Title icon={<FlaskConical size={18} aria-hidden />} title="联动测试" hint={steps.length + ' 个用例'} />
      <div className="ysd-body">
        {sources.length ? (
          <>
            <div className="ysd-list ysd-cases" role="group" aria-label="选择用例">
              {steps.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  className="ysd-case"
                  aria-label={'用例 ' + (i + 1) + ' · ' + label(plan, item.source)}
                  aria-pressed={i === active}
                  disabled={locked}
                  onClick={() => choose(i)}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <b>
                    {label(plan, item.source)}
                    <small>
                      第 {item.index + 1} 条 · {bindingActions[item.action]} → {label(plan, item.target)}
                    </small>
                  </b>
                  <span
                    className="ysd-badge"
                    data-kind={
                      running === i ? 'run' : results[i]?.passed ? 'ok' : results[i] ? 'warn' : 'wait'
                    }
                  >
                    {running === i ? '运行中' : results[i]?.passed ? '通过' : results[i] ? '失败' : '未运行'}
                  </span>
                </button>
              ))}
            </div>
            <div className="ysd-row">
              <button
                className="ysd-button"
                type="button"
                disabled={locked || steps.length >= 24}
                onClick={add}
              >
                <Plus size={14} aria-hidden />
                添加用例
              </button>
              <button
                className="ysd-button"
                type="button"
                disabled={locked || steps.length === 1}
                onClick={discard}
              >
                <Trash2 size={14} aria-hidden />
                移除当前
              </button>
            </div>
            <div className="ysd-fields">
              <SelectField
                title="触发组件"
                disabled={locked}
                items={sources.map((b): Option => [b.id, label(plan, b.id)])}
                value={step.source}
                set={(source) => {
                  pick(source)
                  search('')
                  edit(initialStep(plan, source, step.index))
                }}
              />
              {(data?.rows.length ?? 0) > 60 && (
                <input
                  className="ysd-input"
                  disabled={locked}
                  type="search"
                  aria-label="定位测试记录"
                  placeholder="输入行号或字段值筛查前 60 条匹配记录"
                  value={term}
                  onChange={(e) => search(e.currentTarget.value)}
                />
              )}
              <SelectField
                title="触发记录"
                disabled={locked}
                items={rowsFor(props, step, term)}
                value={String(step.index)}
                set={(value) => edit({ ...step, index: Number(value) })}
              />
              <SelectField
                title="预期动作"
                disabled={locked}
                items={[
                  ['filter', '筛选'],
                  ['select', '选中记录'],
                ]}
                value={step.action}
                set={(action) => edit({ ...step, action: action as ScenarioStep['action'] })}
              />
              <SelectField
                title="预期目标"
                disabled={locked}
                items={targets(plan, step.source)}
                value={step.target}
                set={(target) => edit({ ...step, target })}
              />
            </div>
            <div className="ysd-actions">
              <button
                type="button"
                disabled={locked || !onRun || !canRun(props, step)}
                className="ysd-button ysd-primary"
                onClick={() => void execute([active])}
              >
                <Play size={14} aria-hidden />
                运行当前
              </button>
              {executing && steps.length > 1 ? (
                <button type="button" className="ysd-button" disabled={disabled} onClick={stop}>
                  <Pause size={14} aria-hidden />
                  停止后续
                </button>
              ) : (
                <button
                  type="button"
                  className="ysd-button"
                  disabled={locked || !onRun || !data?.rows.length}
                  onClick={() => void execute(steps.map((_, i) => i))}
                >
                  <ListChecks size={15} aria-hidden />
                  全部运行
                </button>
              )}
            </div>
            <div role="log" aria-label="测试结果" className="ysd-results">
              {count > 0 && (
                <small>
                  已完成 {count}/{steps.length} · {passed} 通过 · {count - passed} 失败
                </small>
              )}
              {Object.entries(results).map(([key, item]) => (
                <button
                  type="button"
                  className="ysd-result"
                  key={key}
                  data-kind={item.passed ? 'ok' : 'warn'}
                  disabled={locked}
                  onClick={() => choose(Number(key))}
                >
                  {item.passed ? <CircleCheck size={16} aria-hidden /> : <CircleX size={16} aria-hidden />}
                  <span>
                    用例 {Number(key) + 1} · {item.message}
                  </span>
                  <ArrowUpRight size={14} aria-hidden />
                </button>
              ))}
            </div>
            {!data?.rows.length ? (
              <small>请传入需要验证的数据。</small>
            ) : !onRun ? (
              <small>尚未连接执行回调，可先编排用例。</small>
            ) : (
              <small>测试按顺序触发筛选或选中，核对主动作及目标。不会发起增删改。</small>
            )}
          </>
        ) : (
          <span className="ysd-empty">没有可用的筛选或选中事件源。</span>
        )}
      </div>
    </section>
  )
}

type Delta = { id: string; name: string; before: string; after: string }
const changes: Record<keyof PageBinding, string> = {
  id: '组件编号',
  component: '组件类型',
  label: '组件标题',
  mode: '组件模式',
  field: '主字段',
  value: '数值字段',
  group: '分组字段',
  extra: '扩展字段',
  aggregate: '聚合方式',
  action: '触发动作',
  target: '联动目标',
  span: '布局宽度',
  conditions: '筛选条件',
  formula: '计算公式',
  transform: '数据转换',
  guard: '事件条件',
  chain: '动作编排',
}
function valueOf(input: unknown) {
  if (input === undefined || input === null || input === '') return '未设置'
  if (typeof input === 'boolean') return input ? '开启' : '关闭'
  if (Array.isArray(input) && input.every((v) => typeof v === 'string')) return input.join('、') || '无'
  return typeof input === 'object' ? JSON.stringify(input) : String(input)
}
function locationOf(plan: PagePlan, id: string) {
  const name = plan.workspace && regionFor(plan.workspace, id)
  return name && plan.workspace
    ? regionLabels[name] + ' · ' + (plan.workspace.regions[name]!.indexOf(id) + 1)
    : id === 'table'
      ? '布局下方'
      : '网格 · ' + (plan.bindings.findIndex((b) => b.id === id) + 1)
}
function describe(key: keyof PageBinding, b: PageBinding, plan: PagePlan) {
  const value = b[key]
  if (key === 'transform') return transformLabel(b.transform)
  if (key === 'guard') return ruleLabel(b.guard)
  if (key === 'chain') return chainLabel(b.chain)
  if (key === 'conditions') return ruleLabel(b.conditions)
  if (key === 'action') return bindingActions[b.action]
  if (key === 'span') return b.span === 6 ? '半宽' : '整行'
  if (key === 'target') return label(plan, b.target)
  if (key === 'aggregate')
    return { count: '计数', sum: '合计', average: '平均值', min: '最小值', max: '最大值' }[b.aggregate]
  return valueOf(value)
}
function compare(left: PagePlan, right: PagePlan) {
  const rows: Delta[] = []
  function add(id: string, name: string, before: unknown, after: unknown) {
    if (JSON.stringify(before) === JSON.stringify(after)) return
    rows.push({ id, name, before: valueOf(before), after: valueOf(after) })
  }
  add('page', '页面标题', left.title, right.title)
  add('page', '页面动效', left.motion, right.motion)
  add('page', '交互动效', left.motionEffects, right.motionEffects)
  add(
    'page',
    '工作空间',
    left.workspace ? workspaceLabels[left.workspace.component] : '普通网格',
    right.workspace ? workspaceLabels[right.workspace.component] : '普通网格',
  )
  add('page', '布局模式', left.workspace?.mode, right.workspace?.mode)
  add('page', '表单', left.form, right.form)
  add('page', '表单步骤', left.formSteps, right.formSteps)
  add('page', '操作权限', left.actions, right.actions)
  add('page', '分析视图', left.analytics, right.analytics)
  const names = new Set([...left.fields, ...right.fields].map((f) => f.name))
  for (const name of names) {
    const a = left.fields.find((f) => f.name === name),
      b = right.fields.find((f) => f.name === name)
    const redact = (f: typeof a) => (f && isPrivate(f) ? { ...f, options: [] } : f)
    add('page', '字段 · ' + name, redact(a), redact(b))
  }
  add(
    'page',
    '表单顺序',
    left.fields.map((f) => f.name),
    right.fields.map((f) => f.name),
  )
  add('table', '主表位置', locationOf(left, 'table'), locationOf(right, 'table'))
  add('table', '显示列', left.columns, right.columns)
  add('table', '查询字段', left.filters, right.filters)
  add('table', '行操作', bindingActions[left.rowAction], bindingActions[right.rowAction])
  add('table', '表格选项', left.table, right.table)
  const ids = new Set([...left.bindings, ...right.bindings].map((b) => b.id))
  for (const id of ids) {
    const a = left.bindings.find((b) => b.id === id),
      b = right.bindings.find((b) => b.id === id)
    if (!a || !b) {
      add(id, a ? '移除组件' : '新增组件', a ? label(left, id) : '无', b ? label(right, id) : '无')
      continue
    }
    add(id, '组件位置', locationOf(left, id), locationOf(right, id))
    for (const key of Object.keys(changes) as (keyof PageBinding)[]) {
      if (JSON.stringify(a[key]) !== JSON.stringify(b[key]))
        add(id, changes[key], describe(key, a, left), describe(key, b, right))
    }
  }
  return rows
}
export function VersionCompare(props: VersionCompareProps) {
  const { plan, versions = [], disabled, onRestore } = props
  const { id, pick } = useObject(props)
  const [chosen, select] = useState('')
  const [scope, limit] = useState(false)
  const [pending, ask] = useState<{ id: string; plan: PagePlan }>()
  const [count, more] = useState(18)
  const version = versions.find((v) => v.id === chosen) ?? versions[0]
  const deltas = version ? compare(version.plan, plan) : []
  const list = scope ? deltas.filter((d) => d.id === id) : deltas
  const confirm = !!version && pending?.id === version.id && pending.plan === plan
  return (
    <section className="yuani-studio-diagnostics" data-diagnostics="VersionCompare" aria-label="版本对比">
      <Title
        icon={<GitCompareArrows size={18} aria-hidden />}
        title="版本对比"
        hint={deltas.length + ' 项变化'}
      />
      <div className="ysd-body">
        {version ? (
          <>
            <SelectField
              title="历史版本"
              value={version.id}
              disabled={disabled}
              items={versions.map((v) => [v.id, v.label])}
              set={(next) => {
                select(next)
                ask(undefined)
                more(18)
              }}
            />
            <div className="ysd-row">
              <small>
                <History size={13} aria-hidden /> 历史版本 → 当前方案
              </small>
              <button
                type="button"
                className="ysd-button"
                disabled={disabled}
                aria-pressed={scope}
                onClick={() => {
                  limit(!scope)
                  more(18)
                }}
              >
                <Target size={14} aria-hidden />
                仅当前对象
              </button>
            </div>
            {scope && (
              <SelectField
                title="对比对象"
                disabled={disabled}
                items={choices(plan)}
                value={id}
                set={(next) => {
                  pick(next)
                  more(18)
                }}
              />
            )}
            <div className="ysd-list">
              {list.length ? (
                list.slice(0, count).map((d) => {
                  const exists =
                    d.id === 'table' || d.id === 'page' || plan.bindings.some((b) => b.id === d.id)
                  return (
                    <div className="ysd-delta" key={d.id + '.' + d.name}>
                      <button
                        type="button"
                        className="ysd-to"
                        disabled={disabled || !exists}
                        onClick={() => pick(d.id)}
                      >
                        <b>
                          {d.name}
                          {exists && <ArrowUpRight size={13} aria-hidden />}
                        </b>
                        <small>
                          {d.id === 'page' ? '页面设置' : label(exists ? plan : version.plan, d.id)}
                        </small>
                      </button>
                      <Pair before={d.before} after={d.after} />
                    </div>
                  )
                })
              ) : (
                <div className="ysd-empty">
                  <Check size={16} aria-hidden />
                  {scope ? '当前对象没有变更。' : '与当前方案一致。'}
                </div>
              )}
              {count < list.length && (
                <button
                  type="button"
                  className="ysd-button"
                  disabled={disabled}
                  onClick={() => more(count + 18)}
                >
                  继续查看 · 余 {list.length - count} 项
                </button>
              )}
            </div>
            {confirm ? (
              <div className="ysd-pause" role="group" aria-label="确认恢复版本">
                <b>恢复「{version.label}」的整个页面配置？</b>
                <small>将替换全部 {deltas.length} 项差异，不会回退记录内容。</small>
                <div className="ysd-actions">
                  <button
                    type="button"
                    className="ysd-button"
                    disabled={disabled}
                    onClick={() => ask(undefined)}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={disabled || !onRestore}
                    className="ysd-button ysd-primary"
                    onClick={() => {
                      ask(undefined)
                      onRestore?.(version.id)
                    }}
                  >
                    确认恢复
                  </button>
                </div>
              </div>
            ) : onRestore ? (
              <button
                type="button"
                className="ysd-button"
                disabled={disabled || !deltas.length}
                onClick={() => ask({ id: version.id, plan })}
              >
                <RotateCcw size={14} aria-hidden />
                恢复此版本
              </button>
            ) : (
              <small>只读对比 · 选择变更项可定位组件。</small>
            )}
          </>
        ) : (
          <div className="ysd-empty">
            <History size={19} aria-hidden />
            调整布局、属性或联动后，即可对比历史版本。
          </div>
        )}
      </div>
    </section>
  )
}
