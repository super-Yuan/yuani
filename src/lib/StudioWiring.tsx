import { useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  CircleAlert,
  CircleCheck,
  Database,
  Filter,
  GitBranch,
  Link2,
  MousePointerClick,
  Play,
  ShieldCheck,
  Table2,
  Trash2,
  Zap,
} from 'lucide-react'
import { Select } from './Select.tsx'
import { parsePagePlan, publicPagePlan, type PageField, type PagePlan } from './pagePlan.ts'
import {
  actionsFor,
  bindingActions,
  boundTypes,
  controlLabel,
  isNumericTarget,
  isPrivate,
  isSupervision,
  schedulingField,
  triggerFor,
  type BindingAction,
  type PageBinding,
} from './bindings.ts'
import { canWriteEvaluation, evaluation, isEvaluation } from './evaluation.ts'
import { compileFormula } from './formulaModel.ts'
import type { FilterGroup } from './filterRules.ts'
import type { Dataset } from './tabular.ts'

type WiringProps = {
  plan: PagePlan
  selectedId?: string
  onSelect?: (id: string) => void
  onChange?: (plan: PagePlan) => void
  disabled?: boolean
}
export type BindingEditorProps = WiringProps & { data?: Dataset }
export type EventEditorProps = WiringProps
export type DataLineageProps = WiringProps
export type AssemblyEvent = {
  id: string
  source: string
  action: string
  target: string
  status: 'ok' | 'error' | 'ignored'
  message: string
  time: number
}
export type AssemblyDebuggerProps = WiringProps & {
  events?: AssemblyEvent[]
  onClear?: () => void
  onTest?: (id: string) => void
}

type Option = [string, string, boolean?]
const keys = ['field', 'value', 'group', 'extra'] as const
const totals = { sum: '合计', average: '平均值', count: '记录数', max: '最大值', min: '最小值' }
const statuses = { ok: '成功', error: '失败', ignored: '未执行' }
const roleLabels: Partial<Record<PageBinding['component'], string[]>> = {
  AgentPlan: ['任务标题', '执行状态', '智能体'],
  AgentTeam: ['智能体', '任务标题', '执行状态'],
  AgentTrace: ['任务标题', '耗时（毫秒）', '智能体', '执行状态'],
  HumanHandoff: ['任务标题', '执行状态', '智能体', '接管原因'],
  KnowledgeSearch: ['资料标题', '资料正文', '分类'],
  Citation: ['资料标题', '资料正文', '引用片段'],
  Confidence: ['任务标题', '置信度', '智能体'],
  RiskCheck: ['任务标题', '风险等级', '风险说明'],
  ContextPicker: ['资料标题', '资料摘要', '资料分类'],
  ToolCall: ['记录标题', '核对字段'],
  AgentSteps: ['步骤名称', '步骤说明', '执行状态'],
  ModelPicker: ['模型名称', '服务商', '可用状态'],
  TokenUsage: ['输入或已用量', '输出量', '用量上限'],
  MessageActions: ['答复', '反馈写入列', '问题标题'],
  StreamText: ['流式正文', '标题'],
  Think: ['公开摘要', '任务标题', '处理状态'],
  AiWriter: ['原文', '建议稿写入列', '记录标题'],
  TextDiff: ['原文', '建议稿', '记录标题'],
  Extraction: ['待提取文本', '提取字段一', '提取字段二'],
  PromptTemplate: ['模板内容', '指令写入列', '模板名称'],
  Clarification: ['筛选字段', '选项说明', '记录标题'],
  AiCommand: ['记录标题', '检索内容', '命令分组'],
  ChangeSet: ['原值写入列', '建议值', '记录标题'],
  GenerativeView: ['分类维度', '数值指标', '记录标题'],
  AgentCursor: ['起点标题', '目标内容', '分组'],
  Assistant: ['检索标题', '回答内容', '资料分组'],
  Conversations: ['会话标题', '会话摘要'],
  MessageList: ['问题', '答复', '分类'],
  Sender: ['关键词检索列'],
  Prompts: ['提示词来源'],
  Bubble: ['问题', '答复'],
  Sources: ['来源标题', '原文摘录'],
  Artifact: ['标题', '正文', '上一版正文'],
  InlineAssistant: ['原文', '建议稿写入列', '记录标题'],
  AiSuggestion: ['采纳写入列', '建议内容', '记录标题'],
  FormulaEditor: ['结果列'],
  FieldMapper: ['记录标识'],
  DataQuality: ['记录标识'],
  DataImporter: ['记录标识'],
  DataExporter: ['记录标识'],
  FilterBuilder: ['默认筛选字段'],
  List: ['条目标题', '辅助说明', '分组字段'],
  Descriptions: ['记录标题', '辅助字段', '分组字段'],
  GanttChart: ['任务名称', '开始时间', '结束日期或工期'],
  Tag: ['标签来源'],
  PageHeader: ['主标题', '副标题', '状态'],
  CommandPalette: ['命令标题', '辅助检索字段', '分组'],
  JsonViewer: ['JSON 或记录标题'],
  DiffViewer: ['原始内容', '修改后内容', '记录标题'],
  ImageCompare: ['原图', '对比图', '记录标题'],
}
function rolesFor(b: PageBinding) {
  if (isEvaluation(b.component)) return evaluation[b.component].roles
  if (b.component === 'Calendar' && b.mode === 'schedule')
    return ['开始时间', '结束时间', '日程标题', '场地或资源']
  if (b.component === 'Tree' && b.mode === 'organization') return ['成员', '职位', '部门']
  if (b.component === 'Tree' && b.mode === 'checkable') return ['勾选项', '', '上级分组']
  if (b.component === 'Statistic' && b.mode === 'trend') return ['时点', '指标']
  if (b.component === 'Progress' && b.mode === 'stacked') return ['分段类别', '指标']
  if (b.mode === 'indexed') return ['条目标题', '辅助说明', '索引字段']
  if (b.mode === 'distribution') return ['评分字段']
  if (b.mode === 'highlight') return ['检索原文', '标题']
  const family = boundTypes.get(b.component)?.family
  if (family === 'chart') return ['分类维度', '数值指标', '分组或第二指标']
  return (
    roleLabels[b.component] ??
    (family === 'view'
      ? ['主字段', '辅助字段', '分组字段']
      : ['Cascader', 'TreeSelect', 'Mentions'].includes(b.component)
        ? ['绑定字段', '', '上级字段']
        : ['绑定字段'])
  )
}
function hasAggregate(b: PageBinding) {
  return (
    b.mode !== 'distribution' &&
    (boundTypes.get(b.component)?.family === 'chart' ||
      b.component === 'Statistic' ||
      b.mode === 'stacked')
  )
}
function accepts(b: PageBinding, f: PageField) {
  if (b.component === 'PasswordInput' || b.component === 'PinInput') return f.control === b.component
  if (isPrivate(f)) return false
  if (b.component === 'NumberKeyboard') return isNumericTarget(f)
  if (b.component === 'CronEditor' || (b.component === 'TimePicker' && b.mode))
    return schedulingField(b.component, b.mode, f)
  return true
}
function label(plan: PagePlan, id: string) {
  if (id === 'page') return '全页'
  if (id === 'table') return '主表'
  const b = plan.bindings.find((item) => item.id === id)
  return b ? (b.label || controlLabel(b.component, b.mode)) + ' · ' + id : '目标不存在'
}
function permitted(plan: PagePlan, action: BindingAction) {
  if (action === 'write') return plan.actions.includes('edit')
  return (
    (action !== 'edit' && action !== 'detail' && action !== 'delete' && action !== 'create') ||
    plan.actions.includes(action)
  )
}
function permissionIssue(plan: PagePlan, action: BindingAction) {
  if (permitted(plan, action)) return ''
  const permission = action === 'write' ? 'edit' : action
  return '当前页面未开放「' + bindingActions[permission] + '」权限。'
}
function isDirected(action: string) {
  return action === 'select' || action === 'filter'
}
function known(plan: PagePlan, id: string) {
  return (
    id === 'page' ||
    id === 'table' ||
    plan.bindings.some((b) => b.id === id)
  )
}
function distinctRoles(b: PageBinding) {
  return isEvaluation(b.component) || isSupervision(b.component)
}
function conflict(b: PageBinding, key: (typeof keys)[number], name: string) {
  if (!name) return false
  return keys.some((other) => {
    if (other === key || b[other] !== name) return false
    if (distinctRoles(b)) return true
    if (b.component === 'Calendar' && b.mode === 'schedule') return key === 'extra' || other === 'extra'
    return (
      b.action === 'write' &&
      ['InlineAssistant', 'AiSuggestion', 'ChangeSet'].includes(b.component) &&
      ['field', 'value'].includes(key) &&
      ['field', 'value'].includes(other)
    )
  })
}
function writeIssue(b: PageBinding) {
  if (isEvaluation(b.component) && !canWriteEvaluation(b.component, b.value, b.group, b.extra ?? ''))
    return '请补全评测写入列及相关依据。'
  if (isSupervision(b.component) && !b.value) return '请先绑定执行状态列。'
  if (
    ['InlineAssistant', 'AiSuggestion', 'ChangeSet'].includes(b.component) &&
    (!b.value || b.field === b.value)
  )
    return '请为原文和建议选择两个不同的字段。'
  return ''
}
function issueFor(plan: PagePlan, b: PageBinding) {
  if (!actionsFor(b.component, b.mode).includes(b.action)) return '动作不适用于当前组件模式，请重新选择动作。'
  if (b.target === b.id) return '目标不能指向自身，请选择其他组件。'
  if (!known(plan, b.target)) return '找不到联动目标，请重新选择目标。'
  if (!isDirected(b.action) && b.target !== 'page') return '当前动作只支持全页执行。'
  const blocked = permissionIssue(plan, b.action)
  if (blocked) return blocked
  if (!plan.fields.some((f) => f.name === b.field && accepts(b, f)))
    return '主字段不存在、受保护或类型不匹配。'
  if (keys.slice(1).some((k) => b[k] && !plan.fields.some((f) => f.name === b[k] && !isPrivate(f))))
    return '辅助列已失效或受保护。'
  if (keys.some((key) => conflict(b, key, b[key] ?? ''))) return '字段用途冲突，请为不同角色选择独立的列。'
  if (b.action === 'write') return writeIssue(b)
  return ''
}
function diagnostics(plan: PagePlan) {
  const items: { id: string; text: string }[] = []
  for (const b of plan.bindings) {
    const text = issueFor(plan, b)
    if (text) items.push({ id: b.id, text })
  }
  if (!permitted(plan, plan.rowAction))
    items.push({ id: 'table', text: permissionIssue(plan, plan.rowAction) })
  if (!items.length) {
    try {
      parsePagePlan(publicPagePlan(plan))
    } catch (e) {
      items.push({ id: 'page', text: e instanceof Error ? e.message : '页面配置无效。' })
    }
  }
  return items
}
function useWiring(props: WiringProps) {
  const [picked, setPicked] = useState<{ base?: string; id: string }>()
  const [scratch, setScratch] = useState<{ base: PagePlan; plan: PagePlan }>()
  const [notice, setNotice] = useState<{ id: string; error?: string }>()
  const plan = !props.onChange && scratch?.base === props.plan ? scratch.plan : props.plan
  const local = picked && picked.base === props.selectedId && known(plan, picked.id) ? picked.id : undefined
  const id =
    (props.onSelect ? props.selectedId : local) ??
    props.selectedId ??
    local ??
    plan.bindings[0]?.id ??
    'table'
  const binding = plan.bindings.find((b) => b.id === id)
  function pick(key: string) {
    if (props.disabled || !known(plan, key)) return
    setPicked({ base: props.selectedId, id: key })
    setNotice(undefined)
    props.onSelect?.(key)
  }
  function change(next: PagePlan) {
    if (props.disabled) return
    let checked: PagePlan
    try {
      // Use the same public API conversion and strict validator as an imported
      // or exported page. Refuse invalid edits without mutating the live plan.
      checked = parsePagePlan(publicPagePlan(next))
    } catch (e) {
      setNotice({ id, error: e instanceof Error ? e.message : '请核对页面配置。' })
      return
    }
    setNotice({ id })
    if (props.onChange) props.onChange(checked)
    else setScratch({ base: props.plan, plan: checked })
  }
  function patch(values: Partial<PageBinding>) {
    if (!binding) return
    change({ ...plan, bindings: plan.bindings.map((b) => (b.id === id ? { ...b, ...values } : b)) })
  }
  return {
    plan,
    id,
    binding,
    pick,
    patch,
    change,
    notice: notice?.id === id ? notice : undefined,
    disabled: !!props.disabled,
  }
}
type Wiring = ReturnType<typeof useWiring>
function Choice({
  title,
  value,
  options,
  update,
  disabled,
}: {
  title: string
  value: string
  options: Option[]
  update: (v: string) => void
  disabled?: boolean
}) {
  const missing = !options.some((o) => o[0] === value)
  return (
    <div className="ysw-choice">
      <span>{title}</span>
      <Select
        aria-label={title}
        value={value}
        disabled={disabled || !options.length}
        onChange={(e) => update(e.currentTarget.value)}
      >
        {missing && (
          <option disabled value={value}>
            请重新选择
          </option>
        )}
        {options.map(([v, name, off]) => (
          <option key={v} value={v} disabled={off}>
            {name}
          </option>
        ))}
      </Select>
    </div>
  )
}
function sourceOptions(plan: PagePlan): Option[] {
  return [['page', '页面'], ['table', '主表'], ...plan.bindings.map((b): Option => [b.id, label(plan, b.id)])]
}
function Header({
  state,
  title,
  icon,
  metric,
}: {
  state: Wiring
  title: string
  icon: ReactNode
  metric?: string
}) {
  const { plan, id, pick, disabled } = state
  return (
    <div className="ysw-head">
      <div className="ysw-heading">
        <span className="ysw-icon">{icon}</span>
        <strong>{title}</strong>
        {metric && <small>{metric}</small>}
      </div>
      <Choice title="当前组件" value={id} options={sourceOptions(plan)} update={pick} disabled={disabled} />
    </div>
  )
}
function Feedback({ state }: { state: Wiring }) {
  const { notice, binding, plan } = state
  const error = notice?.error || (binding ? issueFor(plan, binding) : '')
  return error ? (
    <div className="ysw-alert" role="alert">
      <CircleAlert size={15} aria-hidden />
      {error}
    </div>
  ) : notice ? (
    <div className="ysw-saved" role="status">
      <CircleCheck size={15} aria-hidden />
      已应用配置
    </div>
  ) : null
}

// Never put a raw record into a tooltip, aria-label or data attribute.
function sample(data: Dataset | undefined, name: string) {
  if (!data || !name) return ''
  const index = data.columns.indexOf(name)
  if (index < 0) return '数据源缺少此列'
  const values = data.rows.slice(0, 3).map((row) => {
    const chars = Array.from(String(row[index] ?? '').trim())
    if (!chars.length) return '空值'
    if (chars.length === 1) return '•'
    return chars[0] + '•'.repeat(Math.min(3, chars.length - 1)) + (chars.length > 5 ? chars.at(-1) : '')
  })
  return values.join('　') || '暂无样本'
}
function TableFields({ state }: { state: Wiring }) {
  const { plan, id, disabled, change } = state
  const query = id === 'page'
  const active = query ? plan.filters : plan.columns
  const visible = plan.fields.filter((f) => !isPrivate(f))
  function toggle(name: string) {
    const next = active.includes(name) ? active.filter((f) => f !== name) : [...active, name]
    change(query ? { ...plan, filters: next } : { ...plan, columns: next })
  }
  return (
    <div className="ysw-stack">
      <div className="ysw-row">
        <strong>{query ? '页面筛选字段' : '主表显示列'}</strong>
        <small>
          {query ? '最多 4 个' : '至少 1 个'} · 已选 {active.length}
        </small>
      </div>
      <div className="ysw-tags">
        {visible.map((f) => {
          const selected = active.includes(f.name)
          return (
            <button
              type="button"
              className="ysw-tag"
              key={f.name}
              aria-pressed={selected}
              disabled={disabled || (selected ? !query && active.length <= 1 : query && active.length >= 4)}
              onClick={() => toggle(f.name)}
            >
              {selected && <Check size={14} aria-hidden />}
              {f.name}
            </button>
          )
        })}
        {!visible.length && <small>当前没有公开字段</small>}
      </div>
    </div>
  )
}
export function BindingEditor(props: BindingEditorProps) {
  const state = useWiring(props)
  const { plan, id, binding: b, patch, disabled } = state
  const fields = plan.fields.filter((f) => !isPrivate(f))
  const names = b ? rolesFor(b) : []
  const [preview, show] = useState(true)
  const destinations = b
    ? plan.bindings.filter(
        (peer) =>
          peer.id !== b.id &&
          (peer.target === b.id ||
            b.target === peer.id ||
            b.chain?.some((s) => s.target === peer.id) ||
            peer.chain?.some((s) => s.target === b.id)),
      )
    : []
  return (
    <section className="yuani-studio-wiring" data-wiring="BindingEditor" aria-label="字段绑定编辑器">
      <Header
        state={state}
        title="字段绑定"
        icon={<Database size={18} aria-hidden />}
        metric={fields.length + ' 个公开字段'}
      />
      <div className="ysw-body" key={id}>
        {b ? (
          <div className="ysw-stack">
            <div className="ysw-row">
              <small className="ysw-line">
                <ShieldCheck size={15} aria-hidden />{' '}
                {props.data ? props.data.rows.length + ' 行 · 样本已脱敏' : '按页面字段配置'}
              </small>
              {props.data && (
                <button
                  type="button"
                  className="ysw-text"
                  aria-pressed={preview}
                  disabled={disabled}
                  onClick={() => show(!preview)}
                >
                  {preview ? '隐藏样本' : '查看样本'}
                </button>
              )}
            </div>
            <div className="ysw-controls">
              {keys.map((key, i) => {
                const name = names[i]
                if (!name) return null
                const column = b[key] ?? ''
                const required = b.action === 'write' && !!writeIssue({ ...b, [key]: '' })
                const options: Option[] =
                  key === 'field' ? [] : [['', required ? '写回必填' : '不绑定', required]]
                const choices = key === 'field' ? plan.fields.filter((f) => accepts(b, f)) : fields
                for (const f of choices) {
                  const taken = conflict(b, key, f.name)
                  options.push([
                    f.name,
                    isPrivate(f)
                      ? '受保护字段 · ' + (options.length + 1)
                      : f.name + (taken ? ' · 已占用' : ''),
                    taken,
                  ])
                }
                const showSample =
                  preview && fields.some((f) => f.name === column) && sample(props.data, column)
                return (
                  <div key={key} className="ysw-block" data-slot={key}>
                    <Choice
                      title={name}
                      value={column}
                      options={options}
                      disabled={disabled}
                      update={(value) => {
                        if (key === 'value' && hasAggregate(b)) {
                          patch({ value, aggregate: value ? (b.value ? b.aggregate : 'sum') : 'count' })
                        } else patch({ [key]: value })
                      }}
                    />
                    {showSample && (
                      <small key={column} className="ysw-sample">
                        {showSample}
                      </small>
                    )}
                  </div>
                )
              })}
              {hasAggregate(b) && (
                <div className="ysw-block" data-slot="aggregate">
                  <Choice
                    title="汇总方式"
                    value={b.aggregate}
                    disabled={disabled}
                    options={Object.entries(totals)
                      .map(([key, title]): Option => [key, title, key !== 'count' && !b.value])}
                    update={(aggregate) => patch({ aggregate: aggregate as PageBinding['aggregate'] })}
                  />
                </div>
              )}
            </div>
            {!!destinations.length && (
              <div className="ysw-tags">
                <small>关联组件</small>
                {destinations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="ysw-tag"
                    disabled={disabled}
                    onClick={() => state.pick(item.id)}
                  >
                    {label(plan, item.id)}
                    <ArrowUpRight size={13} aria-hidden />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : id === 'table' || id === 'page' ? (
          <TableFields state={state} />
        ) : (
          <small>请先选择要绑定的组件。</small>
        )}
        <Feedback state={state} />
      </div>
    </section>
  )
}
function actionChoices(plan: PagePlan, actions: BindingAction[], b?: PageBinding): Option[] {
  return actions.map((a): Option => {
    const allowed = permitted(plan, a)
    if (allowed && a === 'write' && b && writeIssue(b)) return [a, bindingActions[a] + ' · 需补全字段', true]
    if (b && (b.chain || b.guard) && !isDirected(a)) return [a, bindingActions[a] + ' · 先清除编排', true]
    return [a, bindingActions[a] + (allowed ? '' : ' · 无权限'), !allowed]
  })
}
export function EventEditor(props: EventEditorProps) {
  const state = useWiring(props)
  const { plan, id, binding: b, patch, change, disabled } = state
  const trigger = b ? triggerFor(b.component, b.mode) : '点击主表行'
  const action = b ? b.action : plan.rowAction
  const options = actionChoices(plan, b ? actionsFor(b.component, b.mode) : ['select', 'detail', 'edit'], b)
  const targets: Option[] = [
    ['page', '全页'],
    ['table', '主表'],
  ]
  for (const other of plan.bindings) if (other.id !== id) targets.push([other.id, label(plan, other.id)])
  const directed = b && isDirected(action)
  const target = b?.target ?? 'page'
  const error = permissionIssue(plan, action)
  return (
    <section className="yuani-studio-wiring" data-wiring="EventEditor" aria-label="事件编辑器">
      <Header state={state} title="事件联动" icon={<Zap size={18} aria-hidden />} />
      <div className="ysw-body" key={id}>
        {!b && id !== 'table' && id !== 'page' ? (
          <small>该组件已移除，请重新选择。</small>
        ) : (
          <>
            <div className="ysw-flow">
              <span>
                <MousePointerClick size={17} aria-hidden />
                {trigger}
              </span>
              <ArrowRight size={16} aria-hidden />
              <strong key={action}>{bindingActions[action]}</strong>
              <ArrowRight size={16} aria-hidden />
              <button
                className="ysw-link"
                type="button"
                disabled={disabled || target === id || !known(plan, target)}
                onClick={() => state.pick(target)}
              >
                {label(plan, target)}
                <ArrowUpRight size={14} aria-hidden />
              </button>
            </div>
            <div className="ysw-controls">
              <Choice
                title="执行动作"
                value={action}
                options={options}
                disabled={disabled}
                update={(value) => {
                  const next = value as BindingAction
                  if (b)
                    patch({
                      action: next,
                      target: isDirected(next) && known(plan, target) && target !== id ? target : 'page',
                    })
                  else change({ ...plan, rowAction: value as PagePlan['rowAction'] })
                }}
              />
              <Choice
                title="联动目标"
                value={target}
                options={
                  directed
                    ? targets.filter(([v]) => !b?.chain?.some((s) => s.target === v && v !== 'page'))
                    : [['page', '全页']]
                }
                disabled={disabled || !directed}
                update={(value) => patch({ target: value })}
              />
            </div>
            <small className="ysw-line">
              <Link2 size={15} aria-hidden />
              {directed
                ? target === 'page'
                  ? '同一页面的组件将共享当前' + (action === 'filter' ? '筛选条件' : '选中记录') + '。'
                  : '只更新指定目标，其他区域保持原有状态。'
                : '该动作由页面统一处理。'}
            </small>
            {!b && error && (
              <div className="ysw-alert" role="alert">
                {error}
              </div>
            )}
            <Feedback state={state} />
          </>
        )}
      </div>
    </section>
  )
}

function ruleFields(group: FilterGroup): string[] {
  const result: string[] = []
  for (const rule of group.rules) {
    if ('rules' in rule) result.push(...ruleFields(rule))
    else {
      result.push(rule.field)
      if (rule.value && typeof rule.value === 'object' && 'field' in rule.value) result.push(rule.value.field)
    }
  }
  return result
}
function inputsFor(b: PageBinding, columns: string[]) {
  const fields = keys.map((k) => b[k]).filter((n): n is string => !!n && columns.includes(n))
  if (b.formula) {
    try {
      fields.unshift(...compileFormula(b.formula, columns, b.action === 'write' ? b.field : undefined).fields)
    } catch {
      /* The plan validator reports invalid formulas in AssemblyDebugger. */
    }
  }
  for (const group of [b.conditions, b.guard, b.transform?.filter])
    if (group) fields.push(...ruleFields(group).filter((n) => columns.includes(n)))
  if (b.transform?.sort) fields.push(b.transform.sort.field)
  return [...new Set(fields)]
}
function Scope({
  only,
  toggle,
  disabled,
}: {
  only: boolean
  toggle: (v: boolean) => void
  disabled: boolean
}) {
  return (
    <button
      type="button"
      className="ysw-tag"
      aria-pressed={only}
      disabled={disabled}
      onClick={() => toggle(!only)}
    >
      <Filter size={13} aria-hidden />
      仅当前组件
    </button>
  )
}
export function DataLineage(props: DataLineageProps) {
  const state = useWiring(props)
  const { plan, id, pick, disabled } = state
  const [only, toggle] = useState(false)
  const [chosen, choose] = useState('')
  const columns = plan.fields.filter((f) => !isPrivate(f)).map((f) => f.name)
  const selected = columns.includes(chosen) ? chosen : ''
  const paths = [
    ...plan.bindings.flatMap((b) => [
      {
        source: b.id,
        action: b.action,
        target: b.target,
        fields: inputsFor(b, columns),
        error: issueFor(plan, b),
      },
      ...(b.chain ?? []).map((step) => ({
        source: b.id,
        action: step.action,
        target: step.target,
        fields: step.field ? [step.field] : inputsFor(b, columns),
        error: undefined,
      })),
    ]),
    {
      source: 'table',
      action: plan.rowAction,
      target: 'page',
      fields: columns.filter((c) => plan.columns.includes(c) || plan.filters.includes(c)),
      error: permissionIssue(plan, plan.rowAction),
    },
  ]
  const visible = paths.filter(
    (p) => (!selected || p.fields.includes(selected)) && (!only || id === p.source || id === p.target),
  )
  return (
    <section className="yuani-studio-wiring" data-wiring="DataLineage" aria-label="数据血缘">
      <Header
        state={state}
        title="数据血缘"
        icon={<GitBranch size={18} aria-hidden />}
        metric={visible.length + ' 条路径'}
      />
      <div className="ysw-body">
        <div className="ysw-scope">
          <Choice
            title="追踪字段"
            value={selected}
            options={[['', '全部公开字段'], ...columns.map((c): Option => [c, c])]}
            update={choose}
            disabled={disabled}
          />
          <Scope only={only} toggle={toggle} disabled={disabled} />
        </div>
        <div className="ysw-list">
          {visible.map((p, k) => (
            <div
              className="ysw-path"
              key={p.source + '-' + k}
              data-active={id === p.source || id === p.target}
              data-issue={!!p.error}
            >
              <div className="ysw-tags" aria-label="数据列">
                {p.fields.map((c) => (
                  <button
                    type="button"
                    key={c}
                    disabled={disabled}
                    className="ysw-tag"
                    aria-pressed={selected === c}
                    onClick={() => choose(selected === c ? '' : c)}
                  >
                    {c}
                  </button>
                ))}
                {!p.fields.length && <small>无公开字段</small>}
              </div>
              <div className="ysw-rail" aria-hidden>
                <ArrowRight size={14} />
              </div>
              <button
                type="button"
                className="ysw-node"
                aria-pressed={id === p.source}
                disabled={disabled}
                onClick={() => pick(p.source)}
              >
                {p.source === 'table' ? <Table2 size={16} aria-hidden /> : <Boxes size={16} aria-hidden />}
                <span>
                  <small>来源组件</small>
                  {label(plan, p.source)}
                </span>
              </button>
              <div className="ysw-rail" aria-hidden>
                <ArrowRight size={14} />
              </div>
              <button
                type="button"
                className="ysw-node"
                aria-pressed={id === p.target}
                disabled={disabled || !known(plan, p.target)}
                onClick={() => pick(p.target)}
              >
                <Link2 size={16} aria-hidden />
                <span>
                  <small>{bindingActions[p.action]}</small>
                  {label(plan, p.target)}
                </span>
              </button>
              {p.error && (
                <div className="ysw-alert">
                  <CircleAlert size={15} aria-hidden />
                  {p.error}
                </div>
              )}
            </div>
          ))}
          {!visible.length && <small>未找到符合条件的路径，请切换字段或取消组件筛选。</small>}
        </div>
      </div>
    </section>
  )
}

function actionLabel(action: string) {
  return Object.hasOwn(bindingActions, action) ? bindingActions[action as BindingAction] : action
}
function eventTime(time: number) {
  if (!Number.isFinite(new Date(time).valueOf())) return '—'
  return new Date(time).toLocaleTimeString('zh-CN', { hour12: false })
}
function TracePoint({ state, refId }: { state: Wiring; refId: string }) {
  const exists = known(state.plan, refId)
  return exists ? (
    <button type="button" className="ysw-link" disabled={state.disabled} onClick={() => state.pick(refId)}>
      {label(state.plan, refId)}
      <ArrowUpRight size={13} aria-hidden />
    </button>
  ) : (
    <span>{exists ? label(state.plan, refId) : refId}</span>
  )
}
export function AssemblyDebugger(props: AssemblyDebuggerProps) {
  const state = useWiring(props)
  const { plan, id, binding, disabled } = state
  const [only, toggle] = useState(false)
  const [status, filter] = useState('all')
  const [local, setLocal] = useState<AssemblyEvent[]>([])
  const [hidden, hide] = useState<string[]>([])
  const issues = diagnostics(plan)
  const logs = [...local, ...(props.events ?? []).filter((e) => !hidden.includes(e.id))].sort(
    (a, b) => b.time - a.time,
  )
  const filtered = logs.filter(
    (e) => (status === 'all' || e.status === status) && (!only || e.source === id || e.target === id),
  )
  function clear() {
    if (disabled) return
    setLocal([])
    if (props.onClear) props.onClear()
    else hide((props.events ?? []).map((e) => e.id))
  }
  function test() {
    if (disabled) return
    if (props.onTest) {
      props.onTest(id)
      return
    }
    const problem = issues.find((item) => item.id === id || item.id === 'page')
    const time = Date.now()
    const testEvent: AssemblyEvent = {
      id: 'static-' + time,
      source: id,
      target: binding?.target ?? 'page',
      action: binding?.action ?? plan.rowAction,
      time,
      status: problem ? 'error' : 'ok',
      message: problem ? '静态检查未通过，' + problem.text : '静态检查通过，未执行数据操作。',
    }
    setLocal((previous) => [testEvent, ...previous].slice(0, 100))
  }
  return (
    <section className="yuani-studio-wiring" data-wiring="AssemblyDebugger" aria-label="组装调试器">
      <Header
        state={state}
        title="组装调试"
        icon={<Activity size={18} aria-hidden />}
        metric={logs.length + ' 条事件'}
      />
      <div className="ysw-body">
        <div className="ysw-stack">
          {issues.length ? (
            issues.map((issue) => (
              <button
                type="button"
                key={issue.id}
                className="ysw-alert"
                disabled={disabled}
                onClick={() => state.pick(issue.id)}
              >
                <CircleAlert size={15} aria-hidden />
                <span>
                  {label(plan, issue.id)} · {issue.text}
                </span>
                <ArrowUpRight size={15} aria-hidden />
              </button>
            ))
          ) : (
            <div className="ysw-saved">
              <CircleCheck size={15} aria-hidden />
              静态检查通过
            </div>
          )}
          <div className="ysw-row">
            <button type="button" className="ysw-run" disabled={disabled || !known(plan, id)} onClick={test}>
              <Play size={14} aria-hidden />
              {props.onTest ? '模拟测试' : '模拟测试 · 仅校验'}
            </button>
            <button type="button" className="ysw-text" disabled={disabled || !logs.length} onClick={clear}>
              <Trash2 size={14} aria-hidden />
              清空日志
            </button>
          </div>
        </div>
        <div className="ysw-scope">
          <Choice
            title="事件状态"
            value={status}
            options={[['all', '全部状态'], ...Object.entries(statuses).map(([k, v]): Option => [k, v])]}
            disabled={disabled}
            update={filter}
          />
          <Scope only={only} toggle={toggle} disabled={disabled} />
        </div>
        <div className="ysw-list" role="log" aria-label="执行日志">
          {!filtered.length && (
            <div className="ysw-empty">
              <Activity size={22} aria-hidden />
              <small>
                {logs.length
                  ? '没有符合条件的事件。'
                  : '请操作页面组件或点击模拟测试，执行记录会出现在这里。'}
              </small>
            </div>
          )}
          {filtered.map((e) => {
            const problem = issues.find((i) => i.id === e.source || i.id === e.target)
            return (
              <div className="ysw-log" key={e.id} data-status={e.status}>
                <div className="ysw-row">
                  <span className="ysw-status">{statuses[e.status]}</span>
                  <small>{eventTime(e.time)}</small>
                </div>
                <div className="ysw-flow">
                  <TracePoint state={state} refId={e.source} />
                  <ArrowRight size={13} aria-hidden />
                  <strong>{actionLabel(e.action)}</strong>
                  <ArrowRight size={13} aria-hidden />
                  <TracePoint state={state} refId={e.target} />
                </div>
                <span>{e.message}</span>
                {e.status === 'error' && (
                  <small>
                    {problem
                      ? '建议修复 · ' + problem.text
                      : '请检查触发记录、字段类型及操作权限，再重新测试。'}
                  </small>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
