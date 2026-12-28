import type { ControlId } from '../studio/controlDocs.ts'

export type ControlMode = {
  value: string
  label: string
  alias?: ControlId
  files?: string[]
  words?: string[]
}
// A mode either owns its original examples or reuses the existing component's cases.
export const families: Partial<Record<ControlId, ControlMode[]>> = {
  Rating: [
    { value: 'stars', label: '星级' },
    {
      value: 'faces',
      label: '表情评分',
      files: ['SurveyFaces', 'MoodDiary', 'WorkshopFaces'],
      words: ['表情评分', '表情打分', '表情评价', '满意度表情', '表情量表'],
    },
    {
      value: 'scale',
      label: '数字量表',
      files: ['RecommendScale', 'ConfidenceScale', 'SurveyResults'],
      words: ['数字量表', '推荐度评分', '数字评分', '推荐度量表', 'NPS量表', '评分量表', '十分制评分'],
    },
  ],
  Typography: [
    { value: 'text', label: '排版' },
    {
      value: 'highlight',
      label: '文本高亮',
      files: ['FeedbackHighlights', 'ManualHighlights', 'InterviewHighlights'],
      words: ['文本高亮', '关键词高亮', '高亮搜索', '关键字高亮', '原文检索', '高亮文本'],
    },
  ],
  Calendar: [
    { value: 'date', label: '日期' },
    {
      value: 'schedule',
      label: '日程',
      files: ['StudioSchedule', 'CampusSchedule', 'ShiftSchedule', 'YearPlanner', 'ResourcePlanner'],
      words: [
        '日程日历',
        '排班日历',
        '日程视图',
        '周日历',
        '周视图日历',
        '预约日历',
        '日程表',
        '日历日程',
        '年视图日历',
        '资源排期',
        '日程拖动',
        '场地排期',
        '日程冲突',
      ],
    },
  ],
  Statistic: [
    { value: 'value', label: '数值' },
    {
      value: 'trend',
      label: '趋势',
      files: ['BookingTrend', 'EnergyTrend', 'WaitTrend'],
      words: ['趋势统计', '趋势指标', '趋势数值', '迷你趋势', '趋势卡片', '统计趋势', '趋势统计数值'],
    },
    {
      value: 'distribution',
      label: '评分分布',
      files: ['CourseDistribution', 'ReferralDistribution', 'ReviewDistribution'],
      words: ['评分分布', '满意度分布', '分数分布', '得分分布', '推荐度分布'],
    },
  ],
  Tag: [
    { value: 'single', label: '单个标签' },
    {
      value: 'group',
      label: '标签组',
      files: ['TopicTags', 'SkillTags'],
      words: [
        '标签组',
        '可选标签',
        '多选标签',
        '筛选标签',
        '标签筛选',
        '状态标签组',
        '状态标签筛选',
        '状态标签过滤',
        '状态标签多选',
      ],
    },
  ],
  NumberKeyboard: [
    { value: 'integer', label: '整数' },
    { value: 'decimal', label: '小数', files: ['WeightKeyboard'] },
    { value: 'amount', label: '金额', files: ['CheckoutKeyboard'] },
  ],
  Button: [
    { value: 'button', label: '按钮' },
    { value: 'group', label: '按钮组', alias: 'ButtonGroup' },
    { value: 'split', label: '分裂按钮', files: ['SplitAction'] },
  ],
  Input: [
    { value: 'text', label: '文本' },
    { value: 'password', label: '密码', alias: 'PasswordInput' },
    { value: 'search', label: '搜索', alias: 'SearchInput' },
    { value: 'textarea', label: '多行', alias: 'Textarea' },
    { value: 'pin', label: '验证码', alias: 'PinInput' },
    { value: 'mask', label: '掩码', files: ['MaskedPhone', 'MaskedAsset'] },
    { value: 'group', label: '组合', alias: 'InputGroup' },
    { value: 'tags', label: '标签', alias: 'TagInput' },
    { value: 'mentions', label: '提及', alias: 'Mentions' },
    { value: 'autocomplete', label: '自动完成', alias: 'AutoComplete' },
  ],
  NumberInput: [
    { value: 'number', label: '数值' },
    { value: 'currency', label: '货币', files: ['CurrencyAmount'] },
    { value: 'percent', label: '百分比', files: ['PercentRate'] },
    {
      value: 'range',
      label: '数值区间',
      files: ['IntervalBudget'],
      words: ['数值区间', '数字区间', '区间输入框', '范围输入框', '金额区间'],
    },
    {
      value: 'unit',
      label: '单位换算',
      files: ['MeasureUnits'],
      words: ['单位换算', '单位切换', '带单位数字'],
    },
    { value: 'scientific', label: '科学计数', files: ['LabScientific'], words: ['科学计数', '指数输入'] },
  ],
  Select: [
    { value: 'single', label: '单选' },
    { value: 'multiple', label: '多选', alias: 'MultiSelect' },
    {
      value: 'search',
      label: '可搜索',
      files: ['RemoteDirectory', 'VirtualLocations', 'RemoteLabels'],
    },
    {
      value: 'table',
      label: '表格选择',
      files: ['RecordLookup', 'CreateChoice'],
      words: ['表格选择', '表格下拉', '创建选项', '自定义选项'],
    },
    {
      value: 'dialog',
      label: '弹窗选择',
      files: ['CrossPagePicker'],
      words: ['弹窗选择', '弹窗多选', '跨页多选'],
    },
    { value: 'tree', label: '树选择', alias: 'TreeSelect' },
    { value: 'cascader', label: '级联', alias: 'Cascader' },
  ],
  TimePicker: [
    { value: 'single', label: '时间' },
    { value: 'range', label: '时间范围', alias: 'TimeRangePicker' },
    {
      value: 'slots',
      label: '预约时段',
      files: ['StudioTimeSlots', 'DeliveryTimeSlots', 'GuidedTimeSlots'],
      words: ['时段选择器', '预约时段选择器', '可预约时段', '时段选择', '时段筛选', '预约时段筛选'],
    },
    {
      value: 'duration',
      label: '时长',
      files: ['SessionDuration', 'RentalDuration', 'ShiftDuration'],
      words: ['时长选择器', '时长输入框', '时长选择', '时长筛选', '时长控件', '持续时间选择器'],
    },
  ],
  Checkbox: [
    { value: 'single', label: '独立' },
    { value: 'group', label: '复选框组', alias: 'CheckboxGroup' },
    {
      value: 'card',
      label: '多选卡片',
      files: ['FeedbackTopicCards', 'TrailKitCards', 'DigestCards'],
      words: ['卡片多选', '多选卡片', '复选卡片组', '卡片复选', '多选卡片组', '卡片式多选'],
    },
  ],
  Radio: [
    { value: 'single', label: '独立' },
    { value: 'group', label: '单选框组', alias: 'RadioGroup' },
    {
      value: 'card',
      label: '单选卡片',
      files: ['FeedbackChannelCards', 'WorkshopCards', 'PlaybackCards'],
      words: ['卡片单选', '单选卡片', '卡片单选组', '单选卡片组', '卡片式单选'],
    },
  ],
  Slider: [
    { value: 'single', label: '单值' },
    {
      value: 'range',
      label: '双滑块',
      files: ['FocusRangeSlider', 'FareRangeSlider', 'DaylightRangeSlider', 'ClimateVerticalSlider'],
    },
  ],
  Badge: [
    { value: 'status', label: '状态标签' },
    { value: 'count', label: '计数徽标', alias: 'CountBadge' },
  ],
  Avatar: [
    { value: 'single', label: '单个' },
    {
      value: 'group',
      label: '头像组',
      files: ['GroupAvatar', 'ReviewGroupAvatar'],
    },
  ],
  Progress: [
    { value: 'line', label: '线形' },
    {
      value: 'circle',
      label: '环形',
      files: ['ReadingGoal', 'PackingCircleProgress', 'PracticeCircleProgress'],
    },
    {
      value: 'dashboard',
      label: '仪表盘',
      files: ['TrailDashboardProgress', 'BatteryDashboardProgress'],
    },
    {
      value: 'stacked',
      label: '分段',
      files: ['SeatAllocation', 'StorageBreakdown', 'SprintSplit'],
      words: ['分段进度条', '堆叠进度条', '分段进度', '多段进度', '堆叠进度', '分段占比'],
    },
  ],
  Table: [
    { value: 'regular', label: '标准' },
    { value: 'tree', label: '树形', alias: 'TreeTable' },
    { value: 'editable', label: '可编辑', alias: 'EditableTable' },
    { value: 'virtual', label: '虚拟滚动', alias: 'VirtualTable' },
  ],
  Tree: [
    { value: 'regular', label: '标准' },
    { value: 'draggable', label: '可拖拽', alias: 'DraggableTree' },
    {
      value: 'checkable',
      label: '勾选树',
      files: ['PermissionTree', 'ShipmentTree', 'SubscriptionTree'],
      words: ['勾选树', '复选树', '可勾选树', '多选树', '树形勾选', '权限树', '复选框树', '勾选树形控件'],
    },
    {
      value: 'organization',
      label: '组织架构',
      files: ['StudioOrg', 'ShiftOrg', 'CouncilOrg'],
      words: ['组织架构图', '组织架构树', '组织架构', '组织结构图', '组织树', '组织图'],
    },
  ],
  List: [
    { value: 'regular', label: '标准' },
    { value: 'sortable', label: '拖拽排序', alias: 'SortableList' },
    { value: 'virtual', label: '虚拟滚动', alias: 'VirtualList' },
    {
      value: 'grouped',
      label: '分组列表',
      files: ['FeedbackGroups', 'PackingGroups', 'ReleaseGroups'],
      words: ['分组列表', '分组折叠列表', '可折叠列表', '折叠列表'],
    },
    {
      value: 'indexed',
      label: '索引列表',
      files: ['ContactIndex', 'CityIndex', 'ChapterIndex'],
      words: ['索引列表', '字母索引', '索引清单', '索引导航列表', '快速索引列表'],
    },
  ],
  Dialog: [
    { value: 'dialog', label: '对话框' },
    { value: 'drawer', label: '抽屉', alias: 'Drawer' },
  ],
  Dropdown: [
    { value: 'click', label: '下拉菜单' },
    { value: 'context', label: '右键菜单', alias: 'ContextMenu' },
  ],
  DatePicker: [
    { value: 'date', label: '日期' },
    { value: 'datetime', label: '日期时间', alias: 'DateTimePicker' },
    { value: 'week', label: '周', files: ['SprintWeek'] },
    { value: 'month', label: '月份', files: ['BillingMonth', 'PeriodReports'] },
    { value: 'quarter', label: '季度', files: ['LaunchQuarter'] },
    { value: 'year', label: '年份', files: ['VintageYear'] },
    { value: 'dates', label: '多个日期', files: ['PracticeDates'] },
    { value: 'daterange', label: '日期范围', alias: 'DateRangePicker' },
    { value: 'datetimerange', label: '日期时间范围', files: ['ExhibitHours'] },
    { value: 'weekrange', label: '周范围', files: ['CourseWeeks'] },
    { value: 'monthrange', label: '月份范围', files: ['LeaseMonths'] },
    { value: 'quarterrange', label: '季度范围', files: ['GrowthQuarters'] },
    { value: 'yearrange', label: '年份范围', files: ['MuseumYears'] },
  ],
}
const redirects = new Map<string, { id: ControlId; mode: ControlMode }>()
for (const id of Object.keys(families) as ControlId[]) {
  for (const mode of families[id]!) if (mode.alias) redirects.set(mode.alias, { id, mode })
}
export function primaryId<T extends string>(id: T): ControlId | T {
  return redirects.get(id)?.id ?? id
}
export function modeProp(id: string) {
  return id === 'DatePicker' ? 'type' : 'mode'
}
export function aliasMode(id: string) {
  return redirects.get(id)?.mode.value
}
export function implementation(id: ControlId, mode?: unknown): ControlId {
  if (mode === undefined) return id
  const variant = families[id]?.find((item) => item.value === mode)
  if (!variant) throw Error(id + ' 不支持该模式。')
  return variant.alias ?? id
}
export function canonicalPath(path: string) {
  const [id, ...tail] = path.split('/')
  return [primaryId(id), ...tail].join('/')
}
import { evaluation, evaluationIds } from './evaluation.ts'
export const aliasWords: Partial<Record<ControlId, string[]>> = {
  Assistant: ['知识问答', '知识库问答', '数据助手', '智能问答', '资料问答', '本地检索', 'AI助手'],
  Conversations: ['聊天记录', '会话管理', '历史会话', '对话列表'],
  Prompts: ['提示词推荐', '推荐问题', '快捷追问', '预设指令'],
  Sender: [
    '语音输入',
    '截图粘贴',
    '斜杠命令',
    '@引用',
    '发送附件',
    'AI输入框',
    '消息输入框',
    '对话输入框',
    '发送消息',
  ],
  Bubble: [
    '多模态消息',
    '多模态内容',
    '内嵌业务组件',
    '多版本回答',
    '消息气泡',
    '流式回答',
    '聊天消息',
    'AI回复',
  ],
  Sources: ['行内引用', '文档页码定位', '引用原文高亮', '资料引用', '引用溯源', '参考资料', '引用列表'],
  AgentSteps: [
    '并行步骤',
    '失败定位',
    '步骤重试',
    '步骤依赖',
    '执行轨迹',
    '智能体步骤',
    '任务链',
    '生成过程',
  ],
  ToolCall: [
    '异步授权', '执行超时', '参数校验', '工具重试',
    '参数编辑',
    '工具批量授权',
    '批量授权',
    '执行结果预览',
    '调用确认',
    '工具审批',
    '执行授权',
    '函数调用',
  ],
  MessageList: [
    '分支导航',
    '消息分组',
    '历史定位',
    '消息虚拟滚动',
    '聊天列表',
    '气泡列表',
    '历史消息',
    '聊天消息列表',
  ],
  MessageActions: [
    '重新生成回答',
    '切换回答版本',
    '详细反馈',
    '消息工具栏',
    '消息反馈',
    '回答操作',
    '回复操作',
  ],
  InlineAssistant: ['行内AI助手', '行内助手', '划词助手', '选区改写', '行内改写'],
  AiSuggestion: ['智能建议', 'AI补全', '智能补全', '灰字补全', '幽灵文本'],
  Clarification: ['智能追问', '需求澄清', '追问卡片', '补充问题', '澄清问题'],
  AiCommand: ['AI指令中心', '智能指令', '自然语言命令', 'AI命令面板'],
  ChangeSet: ['变更集', '批量采纳', '变更审阅', '修改建议集', '变更清单'],
  GenerativeView: ['生成式视图', '动态视图', '生成式界面', 'AI动态视图'],
  Artifact: ['生成物面板', '生成物', '产物面板', '成果面板', '生成物版本'],
  AgentCursor: ['智能光标', 'AI光标', '智能指针', '智能体光标', '光标演示'],
  ...Object.fromEntries(evaluationIds.map((id) => [id, [...evaluation[id].aliases]])),
  AgentPlan: ['任务计划', '智能体计划', '任务拆解', '计划清单', '任务编排'],
  AgentTeam: ['多智能体协作', '多智能体', '智能体团队', '智能体协作', '智能体分工'],
  AgentTrace: ['执行追踪', '执行跟踪', '调用链路', '调用追踪', '耗时追踪'],
  HumanHandoff: ['人工接管', '人机交接', '转人工', '人工介入', '交还智能体'],
  KnowledgeSearch: ['知识检索', '知识库检索', '资料检索', '检索结果', '知识搜索'],
  Citation: ['引用定位', '原文定位', '引用高亮', '证据定位', '引文定位'],
  Confidence: ['置信度', '可信度', '置信评分', '置信分数'],
  RiskCheck: ['风险检查', '风险检测', '风险提示', '风险审查', '风险识别'],
  ContextPicker: [
    '表格选中记录',
    '数据库上下文',
    '文件上下文',
    '网页上下文',
    '上下文选择器',
    '选择上下文',
    '资料多选',
    '上下文多选',
  ],
  Think: ['分阶段公开进度', '分阶段进度', '执行摘要', '思考过程', '推理摘要', '思考状态', '进度摘要'],
  StreamText: [
    '异常续接', '增量 Markdown', '中断恢复', '继续生成',
    '流式表格',
    '局部重新生成',
    '流式公式',
    '数学公式',
    '代码高亮',
    '打字机',
    '流式输出',
    '流式渲染',
    '逐字输出',
  ],
  TokenUsage: [
    '缓存命中',
    '预算预警',
    '费用明细',
    '实时消耗',
    'Token用量',
    'Token 用量',
    '令牌用量',
    '用量统计',
    '上下文预算',
    'Token统计',
  ],
  AiWriter: ['AI写作', 'AI 写作', '智能摘要', '文案润色', '智能改写', 'AI改写', '撰写助手'],
  TextDiff: ['文本差异', '修订对比', '版本审校', '文案审校', '采纳修改'],
  Extraction: [
    '批量提取',
    '字段置信信息',
    '人工校正',
    '提取原文定位',
    '字段提取',
    '信息抽取',
    '识别填表',
    '智能提取',
    '信息提取',
  ],
  PromptTemplate: ['指令模板', '提示词编排', '变量填充', '提示词管理'],
  ModelPicker: ['模型能力标签', '模型价格', '上下文长度', '模型选择', '模型切换', '模型对比', '模型列表'],
  CronEditor: [
    'Cron表达式编辑器',
    'Cron编辑器',
    '定时规则编辑器',
    '周期计划编辑器',
    '定时计划',
    '定时表达式',
    '计划表达式',
    'cron表达式',
  ],
  InlineEdit: ['内联编辑', '就地编辑'],
  NumberKeyboard: ['小键盘', '整数键盘'],
  CommandPalette: ['命令菜单', '命令搜索', '全局搜索'],
  PageHeader: ['页面头部', '页面标题栏'],
  JsonViewer: ['JSON查看器', 'JSON预览', 'JSON树'],
  DiffViewer: ['文本对比', '版本对比', '代码对比', '差异查看器'],
  ImageCompare: ['图像对比', '图片比较', '照片对比'],
  MultiSelect: ['下拉多选', '多选下拉', '多选选择器'],
  DateTimePicker: ['日期与时间选择器', '日期和时间选择器'],
  EditableTable: ['编辑表格', '可编辑表格'],
  TreeTable: ['树表格'],
  SearchInput: ['搜索输入框'],
  AutoComplete: ['自动补全'],
  CheckboxGroup: ['多选框组'],
  Textarea: ['多行输入框'],
  DateRangePicker: ['起止日期', '日期区间'],
  TreeSelect: ['树形选择器'],
}
export const modeWords: Record<string, string[]> = {
  datetimerange: ['日期时间范围选择器', '日期时间范围', '日期时间区间', '时间戳范围'],
  week: ['周选择器', '周选择', '选周'],
  month: ['月份选择器', '月份选择', '月选择', '选择月份'],
  year: ['年份选择器', '年份选择', '年选择', '选择年份'],
  quarter: ['季度选择器', '季度选择', '选择季度'],
  dates: ['多选日期', '日期多选', '多个日期'],
  weekrange: ['周范围', '周区间'],
  monthrange: ['月份范围', '月范围', '月份区间'],
  quarterrange: ['季度范围', '季度区间'],
  yearrange: ['年份范围', '年范围', '年份区间'],
  currency: ['货币输入', '金额输入', '货币格式'],
  percent: ['百分比输入', '百分比格式'],
  mask: ['掩码输入', '手机掩码', '格式化输入', '字母数字掩码'],
  split: ['分裂按钮', '分体按钮'],
  search: ['搜索下拉', '可搜索选择器', '远程搜索下拉', '虚拟下拉'],
  range: ['范围滑块', '双滑块', '区间滑块'],
  circle: ['环形进度', '圆形进度'],
  dashboard: ['仪表盘进度'],
  group: ['头像组', '群组头像'],
  decimal: ['小数键盘', '小数数字键盘'],
  amount: ['金额键盘', '收款键盘', '金额数字键盘'],
}
export function requestedModes(id: ControlId, text: string) {
  const modes = families[id]
  if (!modes) return []
  const params = Array.from(text.matchAll(/\b(?:type|mode)\s*=\s*["']?([\w-]+)/gi), (match) =>
    match[1].toLowerCase(),
  ).filter((value) => modes.some((m) => m.value === value))
  if (params.length) return [...new Set(params)]
  const matches = modes
    .flatMap((m) => {
      if (!m.files) return []
      const words = m.words ?? modeWords[m.value] ?? []
      return words.flatMap((word) => {
        const start = text.indexOf(word)
        return start < 0 ? [] : [{ start, end: start + word.length, value: m.value }]
      })
    })
    .sort((a, b) => a.start - b.start || b.end - a.end)
  let end = 0
  return [
    ...new Set(
      matches
        .filter((m) => {
          if (m.start < end) return false
          end = m.end
          return true
        })
        .map((m) => m.value),
    ),
  ]
}
export function requestedMode(id: ControlId, text: string) {
  return requestedModes(id, text)[0]
}
