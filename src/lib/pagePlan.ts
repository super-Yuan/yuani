import { parseWorkspace, type WorkspacePlan } from './workspacePlan.ts'
export * from './workspacePlan.ts'
import { evaluation, isEvaluation, canWriteEvaluation } from './evaluation.ts'
import { isSupervision, actionsFor, allBindings as bindingCatalog, bindingLimit,
  fieldChoices, fieldKind, multiChoices, isPrivate, isNumericTarget, schedulingField, type BindingAction, type PageBinding } from './bindings.ts'
export { bindingCatalog, allBindings, bindingLimit, bindingActions, actionsFor, triggerFor, type PageBinding } from './bindings.ts'
import { filterFields, businessFilterVariables, tableOptions, type TableOptions } from './recordTools.ts'
import { compileFormula } from './formulaModel.ts'
import { parseFilterGroup } from './filterRules.ts'
import { datasetLimits, type Dataset } from './tabular.ts'
import { aliasMode, families, implementation, modeProp, primaryId } from './controlFamilies.ts'
export const pageControls = [
  'Input',
  'Textarea',
  'NumberInput',
  'DatePicker',
  'DateTimePicker',
  'TimePicker',
  'CronEditor',
  'Select',
  'RadioGroup',
  'Switch',
  'Checkbox',
  'MultiSelect',
  'Rating',
  'Slider',
  'ColorPicker',
  'TagInput',
  'AutoComplete',
  'InputGroup',
  'MarkdownEditor',
  'RichTextEditor',
  'CodeEditor',
  'PasswordInput',
  'SearchInput',
  'PinInput',
  'Mentions',
  'Cascader',
  'TreeSelect',
  'Transfer',
  'DateRangePicker',
  'TimeRangePicker',
  'CheckboxGroup',
  'Radio',
  'Segmented',
  'ImageCropper',
  'SignaturePad',
  'Upload',
] as const
export type PageField = {
  name: string
  control: (typeof pageControls)[number]
  mode?: string
  required: boolean
  unique: boolean
  format: 'text' | 'email' | 'phone' | 'url'
  options: string[]
  min?: number
  max?: number
  maxLength?: number
  dependsOn?: string
}
// Page transitions are a presentation option, not a component bound to a data column.
// Keep the wire format independent of the React/Vue renderer and its imperative API.
export const pageMotionPresets = ['rise', 'fade', 'slide', 'scale', 'pop'] as const
export type PageMotion = (typeof pageMotionPresets)[number]
export const pageMotionEffects = ['path', 'shared', 'scroll', 'spring', 'number', 'timeline'] as const
export type PageMotionEffect = (typeof pageMotionEffects)[number]
export type PagePlan = {
  version: 1
  kind: 'records'
  title: string
  fields: PageField[]
  filters: string[]
  columns: string[]
  actions: ('create' | 'edit' | 'delete' | 'detail')[]
  form: 'drawer' | 'dialog'
  formSteps?: string[]
  table?: TableOptions
  analytics: boolean
  examples: string[]
  bindings: PageBinding[]
  workspace?: WorkspacePlan
  motion?: PageMotion
  motionEffects?: PageMotionEffect[]
  rowAction: 'select' | 'edit' | 'detail'
}

export function withPageMotion(
  plan: PagePlan,
  motion: PageMotion | null | undefined,
  effects: readonly PageMotionEffect[] = plan.motionEffects ?? [],
): PagePlan {
  const next = { ...plan }
  if (motion) next.motion = motion
  else delete next.motion
  if (effects.length) next.motionEffects = [...effects]
  else delete next.motionEffects
  return next
}

type Control = PageField['control']
type Action = PagePlan['actions'][number]

const actions: Action[] = ['create', 'edit', 'delete', 'detail']
const choices = fieldChoices
const numbers: Control[] = ['NumberInput', 'Rating', 'Slider']
const texts: Control[] = ['Input', 'Textarea', 'AutoComplete']
const fold = (value: string) => value.normalize('NFKC').trim().toLowerCase()

function own(data: object, key: PropertyKey) {
  const prop = Object.getOwnPropertyDescriptor(data, key)
  return prop?.enumerable && 'value' in prop
}

// Read only plain data properties. In particular never spread unknown model output into a form.
function record(input: unknown, required: string[], optional: string[] = []) {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(input)) ||
    required.some((k) => !own(input, k)) ||
    Reflect.ownKeys(input).some(
      (k) => typeof k !== 'string' || (!required.includes(k) && !optional.includes(k)) || !own(input, k),
    )
  )
    throw Error('页面方案缺少必要属性或包含未知属性。')
  return input as Record<string, unknown>
}

function list<T extends string | PageField>(
  input: unknown,
  label: string,
  min: number,
  max: number,
  parse: (v: unknown, i: number) => T,
) {
  if (
    !Array.isArray(input) ||
    input.length < min ||
    input.length > max ||
    Reflect.ownKeys(input).length !== input.length + 1
  )
    throw Error(label + '需要 ' + min + ' 至 ' + max + ' 项。')
  const values: T[] = []
  const keys = new Set<string>()
  for (let i = 0; i < input.length; i++) {
    if (!own(input, String(i))) throw Error(label + '存在无效项。')
    const value = parse(input[i], i)
    const key = fold(typeof value === 'string' ? value : value.name)
    if (keys.has(key)) throw Error(label + '不可重复。')
    keys.add(key)
    values.push(value)
  }
  return values
}

function oneOf<T extends string>(value: unknown, options: readonly T[], label: string) {
  if (typeof value !== 'string' || !options.includes(value as T)) throw Error(label + '不在支持范围内。')
  return value as T
}
function flag(value: unknown, label: string) {
  if (typeof value !== 'boolean') throw Error(label + '应为布尔值。')
  return value
}
function labelText(value: unknown, label: string, length = 120) {
  if (
    typeof value !== 'string' ||
    !value ||
    value.length > length ||
    value.trim() !== value ||
    /[\u0000-\u001f]/.test(value)
  )
    throw Error(label + '应为 1 至 ' + length + ' 个字符的单行文本。')
  return value
}

function readMode(key: PageBinding['component'], obj: Record<string, unknown>) {
  if (own(obj, 'type') && (key !== 'DatePicker' || own(obj, 'mode')))
    throw Error('仅日期选择器可以使用 type，请保留一个模式属性。')
  const mode = own(obj, 'type') ? obj.type : obj.mode
  if (mode !== undefined && typeof mode !== 'string') throw Error('组件模式应为字符串。')
  const id = implementation(key, mode)
  return {
    id,
    mode: id === key && mode !== families[key]?.[0].value ? mode : undefined,
  }
}
// Persist the public component API. The internal IDs still select the established,
// separately validated event handlers and private-field rules for older plans.
export function publicPagePlan(plan: PagePlan) {
  function api(key: PageBinding['component'], mode?: string): { mode?: string; type?: string } {
    const id = primaryId(key)
    const name = aliasMode(key) ?? mode
    return name ? { [modeProp(id)]: name } : {}
  }
  return {
    ...plan,
    fields: plan.fields.map(({ control, mode, ...field }) => ({
      ...field,
      control: primaryId(control) as PageField['control'],
      ...api(control, mode),
    })),
    bindings: plan.bindings.map(({ component, mode, ...b }) => ({
      ...b,
      component: primaryId(component),
      ...api(component, mode),
    })),
  }
}
function parseField(input: unknown): PageField {
  const f = record(
    input,
    ['name', 'control', 'required', 'unique', 'format', 'options'],
    ['min', 'max', 'maxLength', 'dependsOn', 'mode', 'type'],
  )
  const name = labelText(f.name, '字段名')
  const resolved = readMode(oneOf(f.control, pageControls, '控件'), f)
  const control = oneOf(resolved.id, pageControls, '控件')
  const kind = fieldKind({ control, mode: resolved.mode })
  const format = oneOf(f.format, ['text', 'email', 'phone', 'url'], '格式')
  const options = list(
    f.options,
    name + '的选项',
    0,
    choices.includes(kind) || resolved.mode === 'slots' ? 60 : 0,
    (v) => labelText(v, '选项'),
  )
  if (multiChoices.includes(kind) && options.some((v) => /[,，、]/.test(v)))
    throw Error('多选项不能包含逗号或顿号。')
  const field: PageField = {
    name,
    control,
    ...(resolved.mode ? { mode: resolved.mode } : {}),
    format,
    options,
    required: flag(f.required, '必填设置'),
    unique: flag(f.unique, '唯一设置'),
  }
  if (format !== 'text' && !texts.includes(control)) throw Error(name + '不能设置文本格式。')
  if (own(f, 'dependsOn')) {
    if (!supportsParent(kind)) throw Error('请为联动字段选择下拉、单选或多选控件。')
    field.dependsOn = labelText(f.dependsOn, '上级字段')
  }
  if (Object.hasOwn(f, 'maxLength')) {
    const n = f.maxLength
    if (
      !texts.includes(control) ||
      typeof n !== 'number' ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > datasetLimits.field
    )
      throw Error(name + '的最大长度应为 1 至 16384 的整数，仅限文本控件。')
    field.maxLength = n
  }
  for (const key of ['min', 'max'] as const) {
    if (!Object.hasOwn(f, key)) continue
    const n = f[key]
    if (resolved.mode === 'duration' && (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0))
      throw Error(name + '的时长上下限应为非负整数分钟。')
    if (
      (!numbers.includes(control) && resolved.mode !== 'duration') ||
      typeof n !== 'number' ||
      !Number.isFinite(n)
    )
      throw Error(name + '的数值范围仅适用于数值控件，且需为有限数字。')
    if (control === 'Rating') {
      const scale = field.mode === 'scale'
      if (!Number.isInteger(n) || n < (scale ? 0 : 1) || n > (scale ? 10 : 5))
        throw Error(scale ? '评分范围需在 0 至 10 之间。' : '评分范围需在 1 至 5 之间。')
    }
    field[key] = n
  }
  if ((field.min ?? -Infinity) > (field.max ?? Infinity)) throw Error(name + '的最小值不能大于最大值。')
  if (control === 'Slider' && (field.min ?? 0) >= (field.max ?? 100))
    throw Error('滑块的最大值需大于最小值。')
  return field
}

export const supportsParent = (control: Control) =>
  fieldChoices.includes(control) && !['Mentions', 'AutoComplete'].includes(control)

function parseAutomation(raw: Record<string, unknown>, fields: PageField[], binding: PageBinding) {
  if (!['transform', 'guard', 'chain'].some((key) => own(raw, key))) return
  const available = filterFields(fields)
  const allowed = available.map((f) => f.key)
  if (own(raw, 'transform')) {
    const value = record(raw.transform, [], ['filter', 'sort', 'limit'])
    const transform: NonNullable<PageBinding['transform']> = {}
    if (own(value, 'filter')) transform.filter = parseFilterGroup(value.filter, available)
    if (own(value, 'sort')) {
      const sort = record(value.sort, ['field', 'direction'])
      transform.sort = {
        field: oneOf(sort.field, allowed, '排序字段'),
        direction: oneOf(sort.direction, ['asc', 'desc'] as const, '排序方向'),
      }
    }
    if (own(value, 'limit')) {
      if (
        typeof value.limit !== 'number' ||
        !Number.isInteger(value.limit) ||
        value.limit < 1 ||
        value.limit > 50000
      )
        throw Error('显示条数应为 1 到 50000 之间的整数。')
      transform.limit = value.limit
    }
    if (!Object.keys(transform).length) throw Error('请至少设置一项数据转换。')
    binding.transform = transform
  }
  if (!own(raw, 'guard') && !own(raw, 'chain')) return
  if (
    !['filter', 'select'].includes(binding.action) ||
    binding.component === 'FilterBuilder' ||
    !allowed.includes(binding.field)
  )
    throw Error('请为公开字段选择筛选或选中动作，再配置事件条件和动作链。')
  if (own(raw, 'guard')) binding.guard = parseFilterGroup(raw.guard, available)
  if (!own(raw, 'chain')) return
  if (
    !Array.isArray(raw.chain) ||
    raw.chain.length < 1 ||
    raw.chain.length > 6 ||
    Reflect.ownKeys(raw.chain).length !== raw.chain.length + 1
  )
    throw Error('动作链支持 1 至 6 步。')
  const targets = new Set([binding.target, binding.id, 'page'])
  const steps: NonNullable<PageBinding['chain']> = []
  for (let i = 0; i < raw.chain.length; i++) {
    if (!own(raw.chain, String(i))) throw Error('无效的动作链步骤。')
    const step = record(raw.chain[i], ['action', 'target'], ['field', 'message'])
    const action = oneOf(step.action, ['notify', 'filter', 'select'] as const, '联动动作')
    const target = labelText(step.target, '联动目标', 32)
    if (action === 'notify') {
      if (target !== 'page' || own(step, 'field')) throw Error('提示步骤应面向页面。')
      steps.push({ action, target, message: labelText(step.message, '提示内容', 80) })
    } else {
      if (targets.has(target) || own(step, 'message') || (action !== 'filter' && own(step, 'field')))
        throw Error('请选择独立的动作目标，避免重复或指向自身。')
      targets.add(target)
      steps.push({
        action,
        target,
        ...(own(step, 'field') ? { field: oneOf(step.field, allowed, '联动字段') } : {}),
      })
    }
  }
  binding.chain = steps
}

function parseBindings(input: unknown, names: string[], fields: PageField[]): PageBinding[] {
  if (
    !Array.isArray(input) ||
    input.length > bindingLimit ||
    Reflect.ownKeys(input).length !== input.length + 1
  )
    throw Error('最多绑定 ' + bindingLimit + ' 个组件。')
  const ids = new Set<string>()
  const result: PageBinding[] = []
  for (let i = 0; i < input.length; i++) {
    if (!own(input, String(i))) throw Error('无效组件绑定。')
    const b = record(
      input[i],
      ['id', 'component', 'field', 'action'],
      [
        'value',
        'group',
        'extra',
        'aggregate',
        'target',
        'span',
        'mode',
        'type',
        'conditions',
        'transform',
        'guard',
        'chain',
        'formula',
        'label',
      ],
    )
    const id = labelText(b.id, '组件编号', 32)
    if (
      !/^[a-zA-Z][\w-]*$/.test(id) ||
      ids.has(id) ||
      ['page', 'table', 'constructor', 'prototype'].includes(id)
    )
      throw Error('组件编号重复或无效。')
    ids.add(id)
    const { id: component, mode } = readMode(
      oneOf(
        b.component,
        bindingCatalog.map((c) => c.id),
        '基础组件',
      ),
      b,
    )
    const field = oneOf(
      b.field,
      /^(PasswordInput|PinInput)$/.test(component)
        ? fields.filter((f) => f.control === component).map((f) => f.name)
        : names,
      '绑定字段',
    )
    if (component === 'NumberKeyboard' && !fields.some((f) => f.name === field && isNumericTarget(f)))
      throw Error('数字键盘只能绑定单个数值字段，请选择数字输入框、评分或单值滑块对应的列。')
    if (
      (component === 'CronEditor' || (component === 'TimePicker' && mode)) &&
      !fields.some((f) => f.name === field && schedulingField(component, mode, f))
    )
      throw Error('请为' + component + '绑定对应的时段、分钟数或周期表达式列。')
    const value = own(b, 'value') ? oneOf(b.value, ['', ...names], '数值字段') : ''
    const group = own(b, 'group') ? oneOf(b.group, ['', ...names], '分组字段') : ''
    const extra = own(b, 'extra') ? oneOf(b.extra, ['', ...names], '扩展字段') : ''
    if (
      extra &&
      component !== 'HumanHandoff' &&
      component !== 'AgentTrace' &&
      !(isEvaluation(component) && evaluation[component].roles.length === 4) &&
      !(component === 'Calendar' && mode === 'schedule')
    )
      throw Error('该组件不支持扩展字段。')
    if (component === 'Calendar' && extra && [field, value, group].includes(extra))
      throw Error('日程资源不能与时间或标题重复。')
    if (own(b, 'conditions') && component !== 'FilterBuilder')
      throw Error('只有条件构建器可以设置 conditions。')
    const conditions = own(b, 'conditions')
      ? parseFilterGroup(b.conditions, filterFields(fields), { variables: businessFilterVariables() })
      : undefined
    const action = oneOf(b.action, actionsFor(component, mode), '组件动作')
    if (
      action === 'write' &&
      ['InlineAssistant', 'AiSuggestion', 'ChangeSet'].includes(component) &&
      (!value || field === value)
    )
      throw Error('请为原文和建议指定两个不同的公开字段。')
    if (isEvaluation(component)) {
      const keys = [field, value, group, extra].filter(Boolean)
      if (new Set(keys).size !== keys.length) throw Error('评测各字段须分别绑定不同列。')
      if (action === 'write' && !canWriteEvaluation(component, value, group, extra))
        throw Error('请补全评测写入列及相关依据，或将动作改为只选中。')
    }
    if (isSupervision(component)) {
      const roles = [field, value, group, extra].filter(Boolean)
      if (new Set(roles).size !== roles.length) throw Error('智能体审查的字段角色不可重复。')
      if (action === 'write' && !value) throw Error('写回需要指定独立的执行状态字段。')
    }
    let formula: string | undefined
    if (own(b, 'formula')) {
      if (component !== 'FormulaEditor' || typeof b.formula !== 'string' || !b.formula.trim())
        throw Error('只有公式编辑器支持非空公式。')
      formula = b.formula.trim()
      compileFormula(formula, names, action === 'write' ? field : undefined)
    }
    const target = own(b, 'target') ? labelText(b.target, '联动目标', 32) : 'page'
    if (target !== 'page' && action !== 'filter' && action !== 'select')
      throw Error('仅筛选和选中支持指定联动目标。')
    if (own(b, 'span') && b.span !== 6 && b.span !== 12) throw Error('组件宽度应为 6 或 12。')
    const aggregate = own(b, 'aggregate')
      ? oneOf(b.aggregate, ['sum', 'average', 'count', 'min', 'max'], '聚合方式')
      : value
        ? 'sum'
        : 'count'
    result.push({
      id,
      component,
      ...(own(b, 'label') && b.label !== '' ? { label: labelText(b.label, '组件标题', 40) } : {}),
      ...(mode ? { mode } : {}),
      ...(conditions ? { conditions } : {}),
      ...(formula ? { formula } : {}),
      field,
      value,
      group,
      ...(extra ? { extra } : {}),
      action,
      target,
      aggregate,
      span: b.span === 6 ? 6 : 12,
    })
    parseAutomation(b, fields, result[result.length - 1])
  }
  for (const b of result) {
    if (b.target === b.id || (!['page', 'table'].includes(b.target) && !ids.has(b.target)))
      throw Error('联动目标不存在或指向自身。')
    if (b.chain?.some((s) => s.action !== 'notify' && s.target !== 'table' && !ids.has(s.target)))
      throw Error('动作链引用了不存在的组件。')
  }
  return result
}

export function parsePagePlan(input: unknown): PagePlan {
  const value = record(
    input,
    [
      'version',
      'kind',
      'title',
      'fields',
      'filters',
      'columns',
      'actions',
      'form',
      'analytics',
      'examples',
    ],
    ['bindings', 'rowAction', 'formSteps', 'table', 'workspace', 'motion', 'motionEffects'],
  )
  if (value.version !== 1 || value.kind !== 'records') throw Error('页面类型或版本不正确。')
  const title = labelText(value.title, '标题', 80)
  if (/<\/?[a-z!][^>]*>/i.test(title)) throw Error('标题应为纯文本。')
  const fields = list(value.fields, '表单字段', 1, datasetLimits.columns, parseField)
  const names = fields.map((f) => f.name)

  const column = (v: unknown) => oneOf(v, names, '字段')
  const rawExamples = list(value.examples, '交互示例', 0, 6, (v) => labelText(v, '示例路径'))

  const publicNames = fields.filter((f) => !isPrivate(f)).map((f) => f.name)
  for (const field of fields) {
    const seen = new Set([field.name])
    let parent = field.dependsOn
    while (parent) {
      if (!publicNames.includes(parent) || seen.has(parent))
        throw Error('上级字段不存在、受保护或出现循环依赖。')
      seen.add(parent)
      parent = fields[names.indexOf(parent)].dependsOn
    }
  }
  const bindings = parseBindings(value.bindings ?? (own(value, 'bindings') ? null : []), publicNames, fields)

  const plan: PagePlan = {
    bindings,
    rowAction: own(value, 'rowAction')
      ? oneOf(value.rowAction, ['select', 'edit', 'detail'], '表格行事件')
      : 'select',
    version: 1,
    kind: 'records',
    title,
    fields,
    filters: list(value.filters, '筛选字段', 0, 4, column),
    columns: list(value.columns, '列表字段', 1, fields.length, column),
    actions: list(value.actions, '页面操作', 0, 4, (v) => oneOf(v, actions, '操作')),
    form: oneOf(value.form, ['drawer', 'dialog'], '表单布局'),
    analytics: flag(value.analytics, '统计图表'),

    examples: rawExamples,
  }
  if (own(value, 'motion')) plan.motion = oneOf(value.motion, pageMotionPresets, '页面动效')
  if (own(value, 'motionEffects')) {
    const effects = list(value.motionEffects, '交互动效', 0, pageMotionEffects.length, (v) =>
      oneOf(v, pageMotionEffects, '交互动效'),
    )
    if (effects.length) plan.motionEffects = pageMotionEffects.filter((name) => effects.includes(name))
  }
  if (own(value, 'formSteps'))
    plan.formSteps = list(value.formSteps, '表单步骤', 2, Math.min(6, fields.length), (v) =>
      labelText(v, '步骤标题', 24),
    )
  if (own(value, 'table')) {
    const flags = record(value.table, [], Object.keys(tableOptions))
    const table: TableOptions = {}
    for (const key of Object.keys(flags) as (keyof TableOptions)[])
      table[key] = flag(flags[key], tableOptions[key])
    plan.table = table
  }

  if (own(value, 'workspace')) plan.workspace = parseWorkspace(value.workspace, bindings)
  return plan
}

// Example-only inputs used by the editor gallery. For a custom layout pass a
// PagePlan to your editor and persist its onChange result in your own app.
const project = '项目管理'
const charts = '项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表'
const workspace = '项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情'
const team = '团队员工管理，按部门用标签页筛选'
const employees = '员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表'
const chat = '知识库聊天界面，左侧会话列表，中间消息列表，右侧引用来源，底部发送框'

function field(name: string, control: Control = 'Input', options: string[] = []): PageField {
  return {name, control, format: 'text', required: false, unique: false, options}
}

export function planPage(example: string): PagePlan {
  if (![project, charts, workspace, team, employees, chat].includes(example)) {
    throw Error('请选择编辑器的内置示例或传入自定义 PagePlan。')
  }
  const people = example === employees || example === team
  const fields = people
    ? [field('工号'), field('姓名'), field('部门','Select',['设计部','研发部','产品部']),
        field('职位'), field('在职状态','Select',['在职','休假']), field('入职日期','DatePicker')]
    : example === chat
      ? [field('编号'), field('问题标题'), field('分类','Select',['协作','开发']),
          field('解答内容','Textarea'), field('更新日期','DatePicker')]
      : [field('项目编号'), field('项目名称'), field('负责人','AutoComplete'), field('开始日期','DatePicker'),
          field('截止日期','DatePicker'), field('项目状态','RadioGroup',['筹备中','进行中','已完成']),
          field('项目进度','Slider'), field('预算','NumberInput'), field('备注','Textarea')]
  const bindings: PageBinding[] = []
  function add(component: PageBinding['component'], field: string, action: BindingAction,
      span: 6 | 12, value = '', group = '') {
    bindings.push({id:'b' + (bindings.length + 1), component, field, action,
      value, group, aggregate:value ? 'sum' : 'count', target:'page', span})
  }
  if (people) {
    add('Tabs','部门','filter',12)
    if (example === employees) {
      add('BarChart','在职状态','filter',6)
      add('Descriptions','姓名','select',6,'','在职状态')
    }
  } else if (example === charts) {
    add('BarChart','负责人','filter',6,'预算')
    add('Tabs','项目状态','filter',12)
    add('List','项目名称','select',12,'预算','项目状态')
  } else if (example === workspace) {
    add('List','项目名称','select',12,'预算','项目状态')
    add('Descriptions','项目名称','select',6,'预算','项目状态')
  } else if (example === chat) {
    add('Conversations','问题标题','select',6,'解答内容')
    add('MessageList','问题标题','select',6,'解答内容','分类')
    add('Sources','问题标题','select',6,'解答内容')
    add('Sender','解答内容','filter',6)
  }
  const page: PagePlan = {
    version:1, kind:'records', fields, bindings, rowAction:example === workspace ? 'detail':'select',
    title: people ? (example === team ? '团队员工管理':'员工管理') : example === chat ? '知识问答管理' : project,
    filters:people ? ['在职状态'] : example === chat ? ['分类'] : example === charts ? ['负责人'] : ['负责人','项目状态'],
    columns:fields.slice(0,6).map(f=>f.name), actions:['create','edit','delete','detail'],
    analytics:false, examples:[], form:'drawer',
  }
  if (example === workspace || example === chat) {
    page.workspace = {
      component: example === chat ? 'ChatLayout' : 'AiWorkspace',
      regions: example === chat
        ? {navigation:['b1'], main:['b2'], aside:['b3'], footer:['b4']}
        : {navigation:['b1'], main:['table'], aside:['b2']},
    }
  }
  return parsePagePlan(page)
}

export function pageData(plan: PagePlan, count = 12): Dataset {
  const columns = plan.fields.map(f => f.name)
  const numericColumns = plan.fields.filter(isNumericTarget).map(f => f.name)
  const rows = Array.from({length: Math.min(100, count)}, (_, i) => plan.fields.map(f => {
    if (isPrivate(f)) return ''
    if (f.options.length) return f.options[i % f.options.length]
    if (isNumericTarget(f)) return String(f.name === '预算' ? 250 * (i+1) : (i*13 + 7) % 100)
    if (f.control === 'DatePicker') return '2026-05-' + String(i%28 + 1).padStart(2,'0')
    if (f.name === '负责人' || f.name === '姓名') return ['林悦','周言','陈舟','唐宁'][i%4]
    if (f.name.includes('编号') || f.name === '工号') return 'ID-' + (1001 + i)
    return f.name + ' ' + (i + 1)
  }))
  return {columns, numericColumns, rows}
}

export function inferBinding(plan: PagePlan, component: 'NumberInput', fieldLabel: string): PageBinding {
  const field = plan.fields.find(f => isNumericTarget(f) && fieldLabel.startsWith(f.name))
  if (!field) throw Error('示例需要数值字段。')
  let index = 1
  while (plan.bindings.some(b => b.id === 'b' + index)) index++
  return { id:'b' + index, component, field:field.name, value:'', group:'', aggregate:'count',
    action:'write', target:'page', span:6 }
}
