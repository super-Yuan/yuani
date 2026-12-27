import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Database,
  Filter,
  GitFork,
  ListFilter,
  MousePointerClick,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { Input } from './Elements.tsx'
import { Select } from './Select.tsx'
import { FilterBuilder } from './FilterBuilder.tsx'
import { bindingActions, controlLabel, isPrivate, type PageBinding } from './bindings.ts'
import { parsePagePlan, publicPagePlan, type PagePlan } from './pagePlan.ts'
import { filterFields } from './recordTools.ts'
import { isFilterReference, parseFilterGroup, type FilterGroup } from './filterRules.ts'
import { compileFormula } from './formulaModel.ts'
import { transformIndexes } from './visualRuntime.ts'
import type { Dataset } from './tabular.ts'

type LogicProps = {
  plan: PagePlan
  selectedId?: string
  onSelect?: (id: string) => void
  onChange?: (plan: PagePlan) => void
  disabled?: boolean
  data?: Dataset
}
export type FieldExplorerProps = LogicProps
export type TransformEditorProps = LogicProps
export type ConditionEditorProps = LogicProps
export type ActionChainProps = LogicProps
type Transform = NonNullable<PageBinding['transform']>
type Step = NonNullable<PageBinding['chain']>[number]
type Slot = 'transform' | 'guard' | 'chain'
type Option = [string, string]
const empty: FilterGroup = { logic: 'and', rules: [] }
function title(plan: PagePlan, id: string) {
  if (id === 'page') return '全页'
  if (id === 'table') return '主表'
  const b = plan.bindings.find((item) => item.id === id)
  return b ? (b.label || controlLabel(b.component, b.mode)) + ' · ' + id : '未找到目标'
}
function useLogic(props: LogicProps) {
  const [local, setLocal] = useState<{ base: PagePlan; value: PagePlan }>()
  const [picked, setPicked] = useState<{ base?: string; id: string }>()
  const [note, tell] = useState<{ id: string; error?: string; value?: PagePlan }>()
  const plan = !props.onChange && local?.base === props.plan ? local.value : props.plan
  const source = !props.onSelect && picked?.base === props.selectedId ? picked?.id : undefined
  const selected = source ?? props.selectedId ?? picked?.id
  const id =
    selected && (selected === 'table' || selected === 'page' || plan.bindings.some((b) => b.id === selected))
      ? selected
      : (plan.bindings[0]?.id ?? 'table')
  const binding = plan.bindings.find((b) => b.id === id)
  const disabled = !!props.disabled
  const aligned =
    props.data &&
    props.data.columns.length === plan.fields.length &&
    plan.fields.every((f, i) => props.data?.columns[i] === f.name)
  const data = aligned ? props.data : undefined
  const fields = plan.fields.filter((f) => !isPrivate(f)).map((f) => f.name)
  const dataMessage = data
    ? data.rows.length
      ? ''
      : '暂无数据，可先配置规则。'
    : props.data
      ? '字段顺序不一致，已暂停数据预览。'
      : '传入 data 后可预览源记录。'
  function pick(key: string) {
    if (disabled) return
    setPicked({ base: props.selectedId, id: key })
    tell(undefined)
    props.onSelect?.(key)
  }
  function apply(slot: Slot, value: Transform | FilterGroup | Step[] | undefined) {
    if (disabled || !binding) return
    try {
      const changed = { ...binding }
      if (value === undefined) delete changed[slot]
      else Object.assign(changed, { [slot]: value })
      const checked = parsePagePlan(
        publicPagePlan({ ...plan, bindings: plan.bindings.map((b) => (b.id === id ? changed : b)) }),
      )
      if (props.onChange) props.onChange(checked)
      else setLocal({ base: props.plan, value: checked })
      tell({ id, value: checked })
    } catch (e) {
      tell({ id, error: e instanceof Error ? e.message : '配置无效，请检查后重试。' })
    }
  }
  const message =
    note?.id === id && (!note.value || JSON.stringify(note.value.bindings) === JSON.stringify(plan.bindings))
      ? note
      : undefined
  return {
    plan,
    id,
    binding,
    disabled,
    fields,
    data,
    dataMessage,
    pick,
    apply,
    message,
    clear: () => tell(undefined),
  }
}
type Logic = ReturnType<typeof useLogic>
type Edit = { state: Logic; b: PageBinding }
function Choice({
  name,
  value,
  options,
  change,
  disabled,
}: {
  name: string
  value: string
  options: Option[]
  change: (value: string) => void
  disabled?: boolean
}) {
  return (
    <div className="ysl-field">
      <small>{name}</small>
      <Select
        aria-label={name}
        disabled={disabled || !options.length}
        value={value}
        onChange={(e) => change(e.currentTarget.value)}
      >
        {options.map(([key, text]) => (
          <option value={key} key={key}>
            {text}
          </option>
        ))}
      </Select>
    </div>
  )
}
function Frame({
  state,
  kind,
  text,
  icon,
  children,
}: {
  state: Logic
  kind: string
  text: string
  icon: ReactNode
  children?: ReactNode
}) {
  const { plan, id, disabled, pick, binding } = state
  const options: Option[] = plan.bindings.map((item) => [item.id, title(plan, item.id)])
  if (kind === 'FieldExplorer' || !binding) options.unshift(['table', '主表'], ['page', '全页'])
  const noTarget = !binding && kind !== 'FieldExplorer'
  const invalid =
    binding &&
    ['ConditionEditor', 'ActionChain'].includes(kind) &&
    (binding.component === 'FilterBuilder' ||
      !['filter', 'select'].includes(binding.action) ||
      !state.fields.includes(binding.field))
  return (
    <section className="yuani-studio-logic" aria-label={text} data-logic={kind}>
      <div className="ysl-heading">
        <div>
          <span className="ysl-icon">{icon}</span>
          <strong>{text}</strong>
        </div>
        <Choice name="当前组件" options={options} value={id} change={pick} disabled={disabled} />
      </div>
      <div className="ysl-body">
        {!state.fields.length ? (
          <small>没有可用的公开字段。</small>
        ) : noTarget ? (
          <small>{plan.bindings.length ? '请选择一个绑定组件。' : '请先添加可绑定组件。'}</small>
        ) : invalid ? (
          <small>请选择可触发筛选或选中记录的组件，条件构建器不支持单行联动。</small>
        ) : (
          children
        )}
      </div>
    </section>
  )
}
function Submit({
  state,
  label,
  error,
  dirty,
  reset,
  apply,
  cancel,
}: {
  state: Logic
  label: string
  error?: string
  dirty: boolean
  reset: () => void
  apply: () => void
  cancel: () => void
}) {
  const { message, disabled } = state
  const warning = error || message?.error
  return (
    <div className="ysl-footer">
      {warning ? (
        <small className="ysl-warn" role="alert">
          {warning}
        </small>
      ) : (
        <small role="status">
          {dirty ? '预览中，应用后更新画布' : message ? '已应用' : '与当前配置一致'}
        </small>
      )}
      <div className="ysl-actions">
        <button type="button" onClick={reset} disabled={disabled}>
          <RotateCcw size={14} />
          重置{label}
        </button>
        {dirty && (
          <button type="button" onClick={cancel} disabled={disabled}>
            放弃
          </button>
        )}
        <button type="button" className="ysl-apply" disabled={disabled || !dirty || !!error} onClick={apply}>
          <Check size={15} />
          应用{label}
        </button>
      </div>
    </div>
  )
}
function Rows({ state, indexes, columns }: { state: Logic; indexes: number[]; columns: string[] }) {
  const { data, fields } = state
  if (!data?.rows.length) return <small>{state.dataMessage}</small>
  if (!indexes.length) return <small>没有符合条件的记录。</small>
  const names = Array.from(new Set([...columns, ...fields]))
    .filter((n) => fields.includes(n))
    .slice(0, 3)
  return (
    <div className="ysl-sample" aria-label="源记录预览">
      <small>
        原表行号 · {names.join(' / ')}
        {indexes.length > 5 ? ' · 前 5 条' : ''}
      </small>
      {indexes.slice(0, 5).map((index) => (
        <div className="ysl-line" key={index}>
          <b>#{index + 1}</b>
          <span>{names.map((n) => data.rows[index][data.columns.indexOf(n)] || '—').join(' / ')}</span>
        </div>
      ))}
    </div>
  )
}
function usesField(group: FilterGroup, field: string): boolean {
  return group.rules.some((rule) =>
    'rules' in rule
      ? usesField(rule, field)
      : rule.field === field ||
        (isFilterReference(rule.value) && 'field' in rule.value && rule.value.field === field),
  )
}
function readsColumn(item: PageBinding, field: string, columns: string[]) {
  if ([item.field, item.group, item.value, item.extra, item.transform?.sort?.field].includes(field))
    return true
  if (item.chain?.some((step) => step.field === field)) return true
  if ([item.conditions, item.guard, item.transform?.filter].some((g) => g && usesField(g, field))) return true
  if (!item.formula) return false
  try {
    return compileFormula(
      item.formula,
      columns,
      item.action === 'write' ? item.field : undefined,
    ).fields.includes(field)
  } catch {
    return false
  }
}
function Distribution({ state, field }: { state: Logic; field: string }) {
  const { data, plan, pick, disabled } = state
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [chosen, choose] = useState<string>()
  const buckets = useMemo(() => {
    const groups = new Map<string, number[]>()
    if (!data) return groups
    const col = data.columns.indexOf(field)
    if (col < 0) return groups
    data.rows.forEach((r, i) => {
      const v = r[col]?.trim() || ''
      if (!groups.has(v)) groups.set(v, [])
      groups.get(v)!.push(i)
    })
    return groups
  }, [field, data])
  const matches = useMemo(
    () =>
      Array.from(buckets)
        .filter(([v]) => (v || '空值').toLowerCase().includes(search.trim().toLowerCase()))
        .sort((a, b) => b[1].length - a[1].length),
    [buckets, search],
  )
  const missing = buckets.get('')?.length ?? 0
  const total = data?.rows.length ?? 0
  const links = plan.bindings.filter((item) => readsColumn(item, field, state.fields))
  const pages = Math.ceil(matches.length / 6)
  const active = Math.min(page, Math.max(0, pages - 1))
  return (
    <>
      <div className="ysl-metrics" role="status">
        <span>
          <small>记录数</small>
          <strong>{total}</strong>
        </span>
        <span>
          <small>非空种类</small>
          <strong>{buckets.size - Number(missing > 0)}</strong>
        </span>
        <span>
          <small>空值</small>
          <strong>{missing}</strong>
        </span>
      </div>
      {!!total ? (
        <div className="ysl-stack">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.currentTarget.value)
              setPage(0)
              choose(undefined)
            }}
            aria-label="搜索分布值"
            placeholder="搜索分布值"
            disabled={disabled}
          />
          {matches.slice(active * 6, active * 6 + 6).map(([v, rows]) => (
            <button
              type="button"
              key={v}
              disabled={disabled}
              className="ysl-bar"
              aria-pressed={v === chosen}
              onClick={() => choose(v === chosen ? undefined : v)}
            >
              <span>{v || '空值'}</span>
              <b>
                {rows.length} · {Math.round((1000 * rows.length) / total) / 10}%
              </b>
              <span aria-hidden="true" className="ysl-track">
                <span style={{ width: (100 * rows.length) / total + '%' }} />
              </span>
            </button>
          ))}
          {!matches.length && <small>暂无匹配值。</small>}
          {pages > 1 && (
            <div className="ysl-actions">
              <button
                type="button"
                disabled={disabled || !active}
                onClick={() => {
                  setPage(active - 1)
                  choose(undefined)
                }}
              >
                上一页
              </button>
              <small>
                {active + 1} / {pages}
              </small>
              <button
                type="button"
                disabled={disabled || active + 1 === pages}
                onClick={() => {
                  setPage(active + 1)
                  choose(undefined)
                }}
              >
                下一页
              </button>
            </div>
          )}
          {chosen !== undefined && buckets.has(chosen) && (
            <Rows state={state} indexes={buckets.get(chosen)!} columns={[field]} />
          )}
        </div>
      ) : (
        <small>{state.dataMessage}</small>
      )}
      <div className="ysl-actions">
        <small>使用此列</small>
        {(plan.columns.includes(field) || plan.filters.includes(field)) && (
          <button type="button" onClick={() => pick('table')} disabled={disabled}>
            主表
            <ArrowRight size={14} />
          </button>
        )}
        {links.map((item) => (
          <button type="button" key={item.id} onClick={() => pick(item.id)} disabled={disabled}>
            {title(plan, item.id)}
            <ArrowRight size={14} />
          </button>
        ))}
        {!links.length && !plan.columns.includes(field) && !plan.filters.includes(field) && (
          <small>尚未绑定</small>
        )}
      </div>
    </>
  )
}
export function FieldExplorer(props: FieldExplorerProps) {
  const state = useLogic(props)
  const { fields, binding, id } = state
  const [choice, setChoice] = useState<{ id: string; value: string }>()
  const selected = choice?.id === id ? choice.value : binding?.field
  const field = selected && fields.includes(selected) ? selected : (fields[0] ?? '')
  return (
    <Frame state={state} kind="FieldExplorer" text="数据探查器" icon={<Database size={17} />}>
      <Choice
        name="探查字段"
        disabled={state.disabled}
        value={field}
        options={fields.map((f) => [f, f])}
        change={(value) => setChoice({ id, value })}
      />
      <Distribution key={id + '-' + field} field={field} state={state} />
    </Frame>
  )
}
function fieldNames(group: FilterGroup): string[] {
  return group.rules.flatMap((item) => ('rules' in item ? fieldNames(item) : [item.field]))
}
function RuleForm({ state, b, condition }: { state: Logic; b: PageBinding; condition: boolean }) {
  const { plan, data, fields, disabled, clear } = state
  const saved = condition ? b.guard : b.transform?.filter
  const [group, change] = useState<FilterGroup>(saved ?? empty)
  const [order, sort] = useState(b.transform?.sort?.field ?? '')
  const [direction, direct] = useState<'asc' | 'desc'>(b.transform?.sort?.direction ?? 'desc')
  const [limit, restrict] = useState(String(b.transform?.limit ?? ''))
  const [rejected, showRejected] = useState(false)
  const choices = useMemo(() => filterFields(plan.fields, data?.rows, saved), [plan.fields, data, saved])
  const filter = group.rules.length ? group : undefined
  const transform: Transform = {}
  if (filter) transform.filter = filter
  if (order) transform.sort = { field: order, direction }
  if (limit) transform.limit = Number(limit)
  const pending = condition ? filter : Object.keys(transform).length ? transform : undefined
  const dirty = JSON.stringify(pending) !== JSON.stringify(condition ? b.guard : b.transform)
  let problem = ''
  try {
    if (filter) parseFilterGroup(filter, choices)
    if (!condition && limit && (!/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 50000))
      problem = '条数请输入 1 至 50000 之间的整数。'
  } catch (e) {
    problem = e instanceof Error ? e.message : '请先补全条件。'
  }
  const preview = useMemo(() => {
    if (problem || !data) return
    const all = data.rows.map((_, i) => i)
    const indexes = condition ? transformIndexes(all, data, plan, b) : all
    // Use the same compiled filter as the runtime, preserving original row indexes.
    const matched = transformIndexes(indexes, data, plan, {
      ...b,
      transform: condition ? { filter } : transform,
    })
    const hit = new Set(matched)
    return { total: indexes.length, matched, blocked: condition ? indexes.filter((i) => !hit.has(i)) : [] }
  }, [data, plan, b, group, limit, order, direction, condition, problem])
  function restore(reset: boolean) {
    clear()
    change(reset ? empty : (saved ?? empty))
    if (!condition) {
      sort(reset ? '' : (b.transform?.sort?.field ?? ''))
      direct(reset ? 'desc' : (b.transform?.sort?.direction ?? 'desc'))
      restrict(reset ? '' : String(b.transform?.limit ?? ''))
    }
    showRejected(false)
  }
  return (
    <>
      <div className="ysl-flow">
        {condition ? (
          <>
            <MousePointerClick size={15} />
            来源记录
            <ArrowRight size={13} />
            条件通过
            <ArrowRight size={13} />
            {bindingActions[b.action]}
          </>
        ) : (
          <>
            <ListFilter size={15} />
            筛选
            <ArrowRight size={13} />
            排序
            <ArrowRight size={13} />
            截取
          </>
        )}
      </div>
      <FilterBuilder
        aria-label={condition ? '执行条件' : '视图筛选'}
        fields={choices}
        disabled={disabled}
        value={group}
        onChange={(g) => {
          clear()
          change(g)
        }}
      />
      {!condition && (
        <div className="ysl-grid">
          <Choice
            name="排序字段"
            value={order}
            options={[['', '原表顺序'], ...fields.map((n): Option => [n, n])]}
            disabled={disabled}
            change={(value) => {
              clear()
              sort(value)
            }}
          />
          <Choice
            name="排序方向"
            value={direction}
            options={[
              ['desc', '降序'],
              ['asc', '升序'],
            ]}
            change={(value) => {
              clear()
              direct(value === 'asc' ? 'asc' : 'desc')
            }}
            disabled={disabled || !order}
          />
          <div className="ysl-field">
            <small>最多显示条数</small>
            <Input
              aria-label="最多显示条数"
              value={limit}
              inputMode="numeric"
              placeholder="不限制"
              maxLength={6}
              disabled={disabled}
              onChange={(e) => {
                clear()
                restrict(e.currentTarget.value)
              }}
            />
          </div>
        </div>
      )}
      {!problem && (
        <div className="ysl-stack">
          {preview && (
            <div className="ysl-summary">
              <span role="status">
                {condition ? '可执行' : '结果'} <strong>{preview.matched.length}</strong> / {preview.total} 条
              </span>
              {condition && (
                <button
                  type="button"
                  onClick={() => showRejected(!rejected)}
                  disabled={disabled}
                  aria-pressed={rejected}
                >
                  {rejected ? '查看命中' : '查看拦截'}
                </button>
              )}
              <span aria-hidden className="ysl-track">
                <span
                  style={{
                    width: (preview.total ? (100 * preview.matched.length) / preview.total : 0) + '%',
                  }}
                />
              </span>
            </div>
          )}
          {condition && preview && (
            <small>
              {rejected ? '未通过条件，主动作与后续步骤均不执行。' : '仅通过条件的来源记录能触发联动。'}
            </small>
          )}
          <Rows
            state={state}
            indexes={preview ? (rejected ? preview.blocked : preview.matched) : []}
            columns={[condition ? '' : order, ...fieldNames(group), b.field]}
          />
          <small>
            {condition
              ? '按已配置的组件视图预检，未叠加运行中的查询。'
              : '按原表数据预览，只更新此组件的视图。'}
          </small>
        </div>
      )}
      <Submit
        state={state}
        dirty={dirty}
        label={condition ? '条件' : '转换'}
        error={problem}
        reset={() => restore(true)}
        cancel={() => restore(false)}
        apply={() => state.apply(condition ? 'guard' : 'transform', pending)}
      />
    </>
  )
}
export function TransformEditor(props: TransformEditorProps) {
  const state = useLogic(props)
  const b = state.binding
  return (
    <Frame state={state} kind="TransformEditor" text="数据转换编辑器" icon={<ListFilter size={17} />}>
      {b && <RuleForm state={state} b={b} key={b.id + JSON.stringify(b.transform)} condition={false} />}
    </Frame>
  )
}
export function ConditionEditor(props: ConditionEditorProps) {
  const state = useLogic(props)
  const b = state.binding
  return (
    <Frame state={state} kind="ConditionEditor" text="事件条件编辑器" icon={<Filter size={17} />}>
      {b && <RuleForm state={state} b={b} key={b.id + JSON.stringify(b.guard)} condition />}
    </Frame>
  )
}
function ChainForm({ state, b }: Edit) {
  const { plan, data, fields, disabled, clear } = state
  const [list, update] = useState<Step[]>(b.chain ?? [])
  const targets = ['table', ...plan.bindings.map((item) => item.id)].filter(
    (key) => key !== b.id && key !== b.target,
  )
  const available = targets.filter((key) => !list.some((item) => item.target === key))
  const sample = useMemo(() => {
    if (!data) return
    const indexes = transformIndexes(
      data.rows.map((_, i) => i),
      data,
      plan,
      b,
    )
    const allowed = b.guard
      ? transformIndexes(indexes, data, plan, { ...b, transform: { filter: b.guard } })
      : indexes
    return allowed[0]
  }, [data, plan, b])
  const problem = list.some((step) => step.action === 'notify' && !step.message?.trim())
    ? '请补充提示内容。'
    : ''
  function set(next: Step[]) {
    clear()
    update(next)
  }
  function add(action: Step['action']) {
    if (disabled || list.length >= 6) return
    if (action === 'notify') set([...list, { action, target: 'page', message: '联动已完成' }])
    else if (available.length) set([...list, { action, target: available[0] }])
  }
  function replace(i: number, step: Step) {
    set(list.map((item, index) => (index === i ? step : item)))
  }
  function move(i: number, offset: number) {
    const next = list.slice()
    next.splice(i + offset, 0, ...next.splice(i, 1))
    set(next)
  }
  const full = disabled || list.length >= 6
  return (
    <>
      <div className="ysl-stack">
        <small>主动作{b.guard ? ' · 已启用执行条件' : ''}</small>
        <div className="ysl-flow">
          <MousePointerClick size={16} />
          {bindingActions[b.action]}
          <ArrowRight size={14} />
          {title(plan, b.target)}
        </div>
        <small>
          {sample === undefined
            ? state.dataMessage || '没有通过条件的记录。'
            : '以源记录 #' + (sample + 1) + ' 预览后续步骤'}
        </small>
      </div>
      <div className="ysl-chain">
        {list.map((step, i) => {
          const prefix = '第 ' + (i + 1) + ' 步'
          const field = step.field ?? b.field
          const value = data && sample !== undefined ? data.rows[sample][data.columns.indexOf(field)] : ''
          return (
            <div
              className="ysl-action"
              key={i + '-' + step.action + '-' + step.target}
              role="group"
              aria-label={prefix}
            >
              <div className="ysl-line">
                <span className="ysl-number">{i + 1}</span>
                <strong>{bindingActions[step.action]}</strong>
                <button
                  type="button"
                  disabled={disabled || !i}
                  aria-label={'上移' + prefix}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  disabled={disabled || i === list.length - 1}
                  aria-label={'下移' + prefix}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={'移除' + prefix}
                  onClick={() => set(list.filter((_, j) => j !== i))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {step.action === 'notify' ? (
                <div className="ysl-field">
                  <small>提示内容 · {step.message?.length ?? 0} / 80</small>
                  <Input
                    aria-label={prefix + '提示内容'}
                    value={step.message ?? ''}
                    disabled={disabled}
                    maxLength={80}
                    onChange={(e) => replace(i, { ...step, message: e.currentTarget.value })}
                  />
                </div>
              ) : (
                <>
                  <div className="ysl-grid">
                    <Choice
                      name={prefix + '目标'}
                      value={step.target}
                      disabled={disabled}
                      change={(target) => replace(i, { ...step, target })}
                      options={targets
                        .filter((t) => t === step.target || available.includes(t))
                        .map((t) => [t, title(plan, t)])}
                    />
                    {step.action === 'filter' && (
                      <Choice
                        name={prefix + '筛选字段'}
                        disabled={disabled}
                        value={step.field ?? ''}
                        options={[['', '跟随主字段 · ' + b.field], ...fields.map((f): Option => [f, f])]}
                        change={(name) =>
                          replace(
                            i,
                            name ? { ...step, field: name } : { action: 'filter', target: step.target },
                          )
                        }
                      />
                    )}
                  </div>
                  {sample !== undefined && (
                    <small>
                      {step.action === 'select'
                        ? '选中源记录 #' + (sample + 1)
                        : field + ' · ' + (value || '空值')}
                    </small>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
      <div className="ysl-stack">
        <small>追加动作 · {list.length} / 6</small>
        <div className="ysl-actions">
          <button type="button" onClick={() => add('filter')} disabled={full || !available.length}>
            <Plus size={14} />
            添加筛选
          </button>
          <button type="button" onClick={() => add('select')} disabled={full || !available.length}>
            <Plus size={14} />
            添加选中
          </button>
          <button type="button" onClick={() => add('notify')} disabled={full}>
            <Plus size={14} />
            添加提示
          </button>
        </div>
        {!available.length && <small>没有其他可用目标。主动作与后续步骤不能重复指向同一组件。</small>}
      </div>
      <Submit
        label="编排"
        state={state}
        dirty={JSON.stringify(list) !== JSON.stringify(b.chain ?? [])}
        error={problem}
        reset={() => set([])}
        cancel={() => set(b.chain ?? [])}
        apply={() => state.apply('chain', list.length ? list : undefined)}
      />
    </>
  )
}
export function ActionChain(props: ActionChainProps) {
  const state = useLogic(props)
  const b = state.binding
  return (
    <Frame state={state} kind="ActionChain" text="多目标动作编排" icon={<GitFork size={17} />}>
      {b && <ChainForm state={state} b={b} key={b.id + JSON.stringify([b.action, b.target, b.chain])} />}
    </Frame>
  )
}
