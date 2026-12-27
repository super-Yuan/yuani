import { evaluation, isEvaluation } from './evaluation.ts'
import type { FilterGroup } from './filterRules.ts'
import type { ControlId } from '../studio/controlDocs.ts'
import { primaryId, families } from './controlFamilies.ts'
import { allTopics as uiTopics, assemblyChapter, workspaceChapter } from './uiTopics.ts'
import type { DataViewConfig } from './tabular.ts'
import type { PageField } from './pagePlan.ts'
export const bindingLimit = 24
export const bindingActions = {
  filter: '筛选',
  select: '选中记录',
  write: '编辑字段',
  create: '新增记录',
  edit: '打开编辑',
  detail: '查看详情',
  delete: '确认删除',
  reset: '重置查询',
  export: '导出列表',
  notify: '提示',
  page: '翻页',
  observe: '跟随数据',
} as const
export type BindingAction = keyof typeof bindingActions
export type BindingTransform = {
  filter?: FilterGroup
  sort?: { field: string; direction: 'asc' | 'desc' }
  limit?: number
}
export type ChainAction = {
  action: 'select' | 'filter' | 'notify'
  target: string
  field?: string
  message?: string
}
export type PageBinding = {
  transform?: BindingTransform
  guard?: FilterGroup
  chain?: ChainAction[]
  id: string
  label?: string
  component: ControlId
  mode?: string
  conditions?: FilterGroup
  formula?: string
  field: string
  value: string
  group: string
  extra?: string
  aggregate: DataViewConfig['aggregate']
  action: BindingAction
  target: string
  span: 6 | 12
}

export const allBindings = uiTopics.flatMap(({ title, entries }) =>
  entries.flatMap((e) => {
    // Workspaces own named regions of a record page. A row/field binding can
    // occupy one of those regions but cannot itself own the outer workspace.
    // Assembly editors receive complete plans and event logs, never a bound row.
    // Motion wraps live page content, never a stand-alone field or a sample animation.
    if (e.id === 'ui' || title === workspaceChapter || title === assemblyChapter) return []
    const family = title.endsWith('表单')
      ? 'field'
      : title.startsWith('AI ') || /绘图|数据展示|数据处理/.test(title)
        ? 'view'
        : /通用|布局|导航|反馈/.test(title)
          ? 'chrome'
          : 'chart'
    return [{ ...e, id: e.id, chapter: title.split(' · ')[1], family, ai: title.startsWith('AI ') }]
  }),
).filter((entry): boolean => entry.id !== 'Motion')
export const bindingCatalog = allBindings
  .filter((c) => primaryId(c.id) === c.id)
  .map((c) => ({
    ...c,
    modes: families[c.id]?.map(({ value, label }) => ({ value, label })),
  }))
export const boundTypes = new Map<ControlId, (typeof allBindings)[number]>(allBindings.map((e) => [e.id, e]))

export const usesAiView = (id: ControlId) => id === 'TextDiff' || !!boundTypes.get(id)?.ai
export function controlLabel(id: ControlId, mode?: string) {
  const base = boundTypes.get(id)?.label ?? id
  const option = families[id]?.find((m) => m.value === mode)
  return option ? base + ' · ' + option.label : base
}

export const fieldChoices = [
  'Select',
  'RadioGroup',
  'MultiSelect',
  'AutoComplete',
  'Radio',
  'Segmented',
  'Cascader',
  'TreeSelect',
  'CheckboxGroup',
  'Transfer',
  'Mentions',
]
export const multiChoices = ['MultiSelect', 'CheckboxGroup', 'Transfer', 'TagInput']
// Card checkboxes store lists like CheckboxGroup. Keep the public component name for export.
export function fieldKind(f: Pick<PageField, 'control' | 'mode'>) {
  return f.control === 'Checkbox' && f.mode === 'card' ? 'CheckboxGroup' : f.control
}
export const isNumericTarget = (f: PageField) =>
  ['NumberInput', 'Rating', 'Slider'].includes(f.control) && f.mode !== 'range'
export const isPrivate = (f: PageField) => f.control === 'PasswordInput' || f.control === 'PinInput'
export function schedulingField(id: ControlId, mode: string | undefined, f: PageField) {
  if (isPrivate(f)) return false
  if (id === 'CronEditor')
    return (
      f.control === 'CronEditor' ||
      /cron|定时规则|触发规则|执行周期|计划表达式|周期表达式|调度规则|重复规则/i.test(f.name)
    )
  if (id === 'TimePicker' && mode === 'duration')
    return (
      f.mode === 'duration' || (f.control !== 'TimePicker' && /时长|分钟|耗时|duration|minutes/i.test(f.name))
    )
  if (id === 'TimePicker' && mode === 'slots')
    return f.control === 'TimePicker' ? f.mode !== 'duration' : /时段|时刻|slot|^time$/i.test(f.name)
  return true
}
const passive =
  /^(BackTop|Toast|Notification|Skeleton|Spinner|Progress|Empty|Result|Divider|Tour|Anchor|Alert|Typography|DragLayout)$/
const direct = /^(Button|Icon|ButtonGroup|FloatButton|Affix|Form|Popconfirm|Link)$/
const supervisionTriggers = {
  AgentPlan: '选择任务或确认进度',
  AgentTeam: '选择智能体',
  AgentTrace: '查看调用',
  HumanHandoff: '确认交接',
  KnowledgeSearch: '应用检索',
  Citation: '打开来源',
  Confidence: '筛选待核对记录',
  RiskCheck: '选择风险等级',
}
export const isSupervision = (id: ControlId): id is keyof typeof supervisionTriggers =>
  Object.hasOwn(supervisionTriggers, id)
const interactiveTriggers = {
  InlineAssistant: '采用选区改写',
  AiSuggestion: '确认补全',
  Clarification: '提交追问',
  AiCommand: '执行指令',
  ChangeSet: '核对变更',
  GenerativeView: '选择数据行',
  Artifact: '切换生成物',
  AgentCursor: '跟随指向',
}
export const isAiInteractive = (id: ControlId): id is keyof typeof interactiveTriggers =>
  Object.hasOwn(interactiveTriggers, id)
export function actionsFor(id: ControlId, mode?: string): BindingAction[] {
  if (mode === 'distribution' || mode === 'highlight') return ['filter', 'select', 'detail']
  if (mode === 'grouped' || mode === 'indexed') return ['select', 'detail', 'edit', 'filter']
  if (id === 'Tree' && mode === 'checkable') return ['filter']
  if (id === 'Progress' && mode === 'stacked') return ['filter', 'select', 'detail']
  if (id === 'Statistic' && mode === 'trend') return ['select', 'filter', 'detail']
  if ((id === 'Calendar' && mode === 'schedule') || (id === 'Tree' && mode === 'organization'))
    return ['select', 'detail', 'edit', 'filter']
  const family = boundTypes.get(id)?.family
  if (id === 'FormulaEditor' || id === 'FieldMapper') return ['observe', 'write']
  if (id === 'DataImporter') return ['create']
  if (id === 'DataExporter') return ['export']
  if (id === 'DataQuality') return ['select', 'detail', 'filter']
  if (isEvaluation(id)) return [evaluation[id].action, 'select']
  if (id === 'AgentPlan' || id === 'HumanHandoff') return ['write', 'select', 'detail']
  if (id === 'AgentTrace' || id === 'Citation') return ['select', 'detail']
  if (isSupervision(id)) return ['filter', 'select', 'detail']
  if (id === 'Clarification') return ['filter']
  if (id === 'AiCommand') return ['select', 'detail', 'edit', 'filter']
  if (id === 'GenerativeView') return ['select', 'detail', 'filter', 'write']
  if (id === 'Artifact') return ['select', 'detail']
  if (id === 'AgentCursor') return ['select', 'detail', 'filter']
  if (id === 'ChangeSet' || id === 'AiSuggestion' || id === 'InlineAssistant')
    return ['write', 'select', 'detail']
  if (id === 'Sender') return ['filter']
  if (id === 'Prompts') return ['filter', 'select', 'detail']
  if (['AiWriter', 'TextDiff', 'Extraction', 'PromptTemplate'].includes(id))
    return ['write', 'detail', 'select']
  if (id === 'ModelPicker') return ['select', 'detail', 'filter']
  if (id === 'ToolCall') return ['detail', 'edit', 'select', 'filter']
  if (id === 'ContextPicker') return ['filter']
  if (id === 'TokenUsage' || id === 'Think' || id === 'StreamText') return ['detail', 'select']
  if (id === 'MessageActions') return ['write', 'detail', 'select']
  if (usesAiView(id)) return ['select', 'detail', 'filter']
  if (id === 'Tag') return ['filter', 'select', 'detail']
  if (id === 'PageHeader') return ['detail', 'edit', 'create', 'export', 'reset', 'delete']
  if (id === 'CommandPalette') return ['select', 'detail', 'edit', 'filter']
  if (id === 'InlineEdit') return ['write']
  if (id === 'NumberKeyboard') return ['write', 'filter']
  if (id === 'DiffViewer' || id === 'JsonViewer' || id === 'ImageCompare') return ['select']
  if (id === 'FilterBuilder') return ['filter']
  if (passive.test(id)) return ['observe']
  if (id === 'Pagination') return ['page']
  if (id === 'Form') return ['create', 'edit']
  if (family === 'field')
    return /Editor|Password|PinInput|Upload|Signature|Cropper|Mentions/.test(id)
      ? ['write']
      : ['filter', 'write']
  if (direct.test(id))
    return ['create', 'edit', 'detail', 'delete', 'reset', 'export', 'notify', 'filter', 'select']
  return ['filter', 'select', 'detail', 'edit', 'notify']
}
export function triggerFor(id: ControlId, mode?: string) {
  if (mode === 'distribution') return '选择分数'
  if (mode === 'highlight') return '查找原文'
  if (mode === 'indexed' || mode === 'grouped') return '选择条目'
  if (mode === 'card') return id === 'Radio' ? '切换卡片' : '勾选卡片'
  if (mode === 'faces' || mode === 'scale') return '提交评分'
  if (id === 'Tree' && mode === 'checkable') return '勾选节点'
  if (id === 'Tree' && mode === 'organization') return '选择成员'
  if (id === 'Statistic' && mode === 'trend') return '选择时点'
  if (id === 'Progress' && mode === 'stacked') return '点击分段'
  if (id === 'Calendar' && mode === 'schedule') return '选择日程'
  if (id === 'FormulaEditor') return '确认计算'
  if (id === 'FieldMapper') return '应用映射'
  if (id === 'DataQuality') return '定位问题'
  if (id === 'DataImporter') return '确认导入'
  if (id === 'DataExporter') return '选择范围'
  if (id === 'Assistant' || id === 'Sources') return '选择出处'
  if (id === 'Conversations') return '切换会话'
  if (id === 'Bubble') return '查看原文'
  if (id === 'AgentSteps') return '选择步骤'
  if (id === 'ToolCall') return '确认调用'
  if (isEvaluation(id)) return evaluation[id].trigger
  if (isSupervision(id)) return supervisionTriggers[id]
  if (isAiInteractive(id)) return interactiveTriggers[id]
  if (id === 'AiWriter') return '采用建议'
  if (id === 'TextDiff') return '接受修改'
  if (id === 'Extraction') return '确认提取'
  if (id === 'PromptTemplate') return '应用指令'
  if (id === 'ModelPicker') return '选择模型'
  if (id === 'MessageList') return '定位消息'
  if (id === 'MessageActions') return '消息操作'
  if (id === 'ContextPicker') return '选择上下文'
  if (id === 'TokenUsage') return '查看用量记录'
  if (id === 'Think') return '查看处理记录'
  if (id === 'StreamText') return '查看原记录'
  if (id === 'Sender') return '发送关键词'
  if (id === 'Prompts') return '选择提示词'
  if (id === 'CronEditor') return '确认计划'
  if (id === 'Tag') return '选择标签'
  if (id === 'InlineEdit') return '确认修改'
  if (id === 'NumberKeyboard') return '确认数值'
  if (id === 'PageHeader') return '点击操作'
  if (id === 'CommandPalette') return '执行命令'
  if (id === 'JsonViewer' || id === 'DiffViewer' || id === 'ImageCompare') return '切换记录'
  if (id === 'FilterBuilder') return '条件改变'
  if (id === 'Pagination') return '切换页码'
  if (/Toast|Notification/.test(id)) return '操作完成'
  if (/Skeleton|Spinner/.test(id)) return '加载中'
  if (/DraggableTree|SortableList/.test(id)) return '拖动排序'
  if (id === 'Kanban') return '选卡或换列'
  if (id === 'EditableTable') return '选行或改单元格'
  if (passive.test(id)) return '数据变化'
  if (id === 'Form') return '点击'
  if (boundTypes.get(id)?.family === 'field') return '值改变'
  return direct.test(id) ? '点击' : '选择'
}
