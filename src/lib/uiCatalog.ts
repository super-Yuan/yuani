import { componentSpan } from './responsive.ts'
import { families, modeWords, modeProp, aliasWords, requestedMode } from './controlFamilies.ts'
import { controlDocs, modeDoc, caseMode, type ControlId } from '../studio/controlDocs.ts'
import { uiItemLimit } from './uiPlan.ts'
import { uiTopics, allTopics, workspaceChapter, assemblyChapter } from './uiTopics.ts'

export type UiCatalogEntry = {
  id: ControlId
  responsive: { span: ReturnType<typeof componentSpan> }
  label: string
  chapter: string
  keywords: string
  intro: string
  cases: { path: string; title: string; hint: string; mode?: string }[]
  modes?: {
    prop: string
    value: string
    label: string
    props: { name: string; type: string; description: string }[]
  }[]
  props: { name: string; type: string; description: string }[]
}

// Specific descriptions precede shared rows, e.g. BubbleChart's vertical unit.
export function propertiesFor(id: ControlId, file?: string) {
  const mode = file ? caseMode(id, file) : undefined
  const props = mode ? modeDoc(mode).props : controlDocs[id].props
  const rows = new Map<string, { type: string; help: string }>()
  for (const [label, type, help] of props) {
    const names = label.split(' / ')
    const types = type.split(' / ')
    names.forEach((name, i) => {
      if (!rows.has(name))
        rows.set(name, {
          type: mode && name === modeProp(id) ? mode.value : types.length === names.length ? types[i] : type,
          help,
        })
    })
  }
  return rows
}

export const uiCatalog: UiCatalogEntry[] = uiTopics.flatMap(({ title: chapter, entries }) =>
  entries.flatMap(({ id, label, keywords }): UiCatalogEntry[] => {
    if (id === 'ui') return []
    const { intro, cases } = controlDocs[id]
    return [
      {
        id,
        responsive: { span: componentSpan(id) },
        label,
        chapter,
        keywords,
        intro,
        cases: cases.map(([file, title]) => ({
          path: id + '/' + file,
          title,
          hint: caseMode(id, file)?.label ?? label,
          mode: caseMode(id, file)?.value,
        })),
        modes: families[id]?.map((m) => ({
          prop: modeProp(id),
          value: m.value,
          label: m.label,
          props: modeDoc(m).props.map(([name, type, description]) => ({ name, type, description })),
        })),
        props: Array.from(propertiesFor(id), ([name, { type, help }]) => ({ name, type, description: help })),
      },
    ]
  }),
)

const fold = (s: string) => s.normalize('NFKC').toLowerCase().trim()
// Resolve registered titles before splitting natural language at punctuation.
// Duplicate titles keep the normal contextual search unless qualified by a component.
const exactExamples = new Map<string, string>()
const titles = new Map<string, string | undefined>()
for (const { id, label, cases } of uiCatalog) {
  for (const { path, title } of cases) {
    const name = fold(title)
    titles.set(name, titles.has(name) ? undefined : path)
    exactExamples.set(fold(path), path)
    exactExamples.set(fold(label + '的' + title), path)
    exactExamples.set(fold(id + '/' + title), path)
  }
}
for (const { id, label } of uiCatalog) {
  titles.delete(fold(id))
  titles.delete(fold(label))
}
for (const [name, path] of titles) if (path) exactExamples.set(name, path)

type Term = { word: string; component: UiCatalogEntry; path?: string; alias?: boolean }

// Long aliases such as “三维柱状图” must precede the narrower “柱状图”.
// Route explicit capabilities to working examples, without changing a component's default case.
const caseTerms: Record<string, string[]> = {
  MotionStudio: [
    '动画组件', '动画能力', '通用动画', '动画效果', '动画预设', '动效工作台', '缓动曲线',
    'motion studio', 'animation presets', 'animation component',
  ],
  MotionPath: [
    '路径动画', '路径动效', '路径跟随', '沿路径运动', '曲线运动', '贝塞尔路径', '航线追踪',
    'motion path', 'path animation', 'follow path', 'bezier path', 'rotateAlongPath',
  ],
  MotionShared: [
    '共享元素转场', '共享元素', '共享转场', '封面转场', '共享布局动画',
    'shared element transition', 'shared elements', 'shared layout', 'sharedId',
  ],
  MotionScroll: [
    '滚动进度联动', '滚动进度', '滚动联动', '滚动驱动', '滚动跟随', '滚动视差',
    'scroll progress', 'scroll linked', 'scroll-linked animation', 'scroll-driven animation', 'scroll scrubbing',
  ],
  MotionSpring: [
    '物理弹簧', '弹簧参数', '弹簧动画', '弹性阻尼', '弹簧回弹', '阻尼动画',
    'physical spring', 'spring physics', 'spring animation', 'spring damping',
  ],
  MotionNumber: [
    '数字翻牌', '数值翻牌', '翻牌数字', '数字翻转', '金额翻牌', '翻牌计数器',
    'number flip', 'flip counter', 'rolling digits', 'digit flip', 'odometer',
  ],
  MotionTimeline: [
    '多组件时间轴编排', '多组件时间轴', '时间轴编排', '动画时间轴', '动效编排', '多轨动画',
    'animation timeline', 'motion timeline', 'multi-track animation', 'timeline orchestration',
  ],
  MotionPresence: [
    '进出场', '入场退场', '进场动画', '入场动画', '退场动画', '出场动画',
    'enter and exit', 'enter animation', 'exit animation',
  ],
  MotionSequence: ['关键帧', '动画进度', '逐帧播放', 'keyframes', 'keyframe animation'],
  MotionList: [
    '错峰动画', '交错动画', '错峰入场', '列表错峰', '列表错峰与重排', '列表重排', '列表重排动画', '列表动画',
    'stagger', 'staggered list', 'list animation', 'list reorder', 'FLIP layout',
  ],
  MotionGesture: [
    '手势动效', '按压反馈', '悬停动画', '按压动画', '悬停动效', '按压动效',
    'hover and press', 'hover animation', 'press animation',
  ],
  MotionViewport: [
    '滚动入场', '滚动进入', '滚动触发', '滚动动画', '进入可视区',
    'scroll into view', 'scroll reveal', 'scroll-triggered animation',
  ],
  RichComposer: aliasWords.Sender!.slice(0, 5),
  MediaResponse: aliasWords.Bubble!.slice(0, 4),
  BranchArchive: aliasWords.MessageList!.slice(0, 4),
  VersionFeedback: aliasWords.MessageActions!.slice(0, 3),
  RichReportStream: aliasWords.StreamText!.slice(0, 5),
  MilestoneThink: aliasWords.Think!.slice(0, 3),
  PageCitations: aliasWords.Sources!.slice(0, 3),
  AuthorizeTools: aliasWords.ToolCall!.slice(0, 4),
  ParallelTrace: aliasWords.AgentSteps!.slice(0, 4),
  ContextOrigins: aliasWords.ContextPicker!.slice(0, 4),
  ModelCapacity: aliasWords.ModelPicker!.slice(0, 3),
  ExtractionProof: aliasWords.Extraction!.slice(0, 4),
  UsageCache: aliasWords.TokenUsage!.slice(0, 4),
  TableWorkspaces: ['列显隐', '多列排序', '表格视图', '展开行', '单元格选区', '列设置'],
  TablePasteGrid: ['批量粘贴', '表格粘贴'],
  FormDraftReview: ['表单草稿', '自动保存', '修改对比', '草稿保存'],
  FormReadSections: ['只读表单', '表单分区'],
  UploadChunks: ['分片上传', '断点续传', '暂停上传', '上传重试'],
  UploadClipboard: ['粘贴上传', '剪贴板上传'],
  FilterOperands: ['字段间比较', '字段比较', '相对日期', '相对时间', '动态变量'],
  FilterWorkspaces: ['筛选视图', '命名视图'],
  RecordLookup: ['表格选择', '表格下拉'],
  CrossPagePicker: ['跨页多选', '弹窗选择', '弹窗多选'],
  CreateChoice: ['创建选项', '自定义选项'],
  LazyLibrary: ['异步加载树', '异步树', '懒加载树'],
  VirtualArchive: ['虚拟树', '虚拟滚动树'],
  EditDirectory: ['节点编辑', '节点复制', '编辑树节点'],
  WorkspaceTabs: ['可关闭标签页', '标签页排序', '标签页溢出'],
  VerticalSettings: ['垂直标签页', '垂直tabs'],
  NestedActions: ['多级菜单', '多级下拉'],
  FilterActions: ['多选菜单', '可搜索菜单'],
  IntervalBudget: ['数值区间', '金额区间', '区间输入框'],
  MeasureUnits: ['单位换算', '单位切换'],
  LabScientific: ['科学计数法'],
  YearPlanner: ['年视图', '年度日历'],
  ResourcePlanner: ['资源排期', '场地排期', '事件拖动', '日程拖动', '排期冲突'],
  ReviewWindow: ['全屏弹窗', '拖动弹窗', '关闭前校验', '可缩放弹窗'],
  ShareSheet: ['底部动作面板', '底部操作面板'],
  ProofPreview: ['图片懒加载', '渐进加载', '加载失败占位'],
  WorkspaceShell: ['多层侧栏', '自动折叠', '布局记忆', '布局状态记忆'],
}
export function caseKeywords(file: string): readonly string[] {
  return Object.hasOwn(caseTerms, file) ? caseTerms[file] : []
}
// A short keyword like “对比” is too broad to imply a second component.
const terms: Term[] = uiCatalog.flatMap((component) => [
  ...component.cases.flatMap(({ path }) =>
    caseKeywords(path.split('/')[1]).map((name) => ({ component, word: fold(name), path })),
  ),
  ...(families[component.id] ?? []).slice(1).flatMap((mode) => {
    const old = mode.alias && allTopics.flatMap((ch) => ch.entries).find((item) => item.id === mode.alias)
    const path = component.cases.find((c) => c.mode === mode.value)?.path
    const labels = old
      ? [
          old.id,
          old.label,
          ...(aliasWords[old.id as ControlId] ?? []),
          ...old.keywords.split(/\s+/).filter((k) => k.length >= 4),
        ]
      : [...(mode.words ?? modeWords[mode.value] ?? [])]
    if (component.id === 'DatePicker') labels.push(mode.label + '选择器')
    return labels.map((name) => ({ component, word: fold(name), path }))
  }),
  ...[component.id, component.label, ...(aliasWords[component.id] ?? [])].map((name) => ({
    component,
    word: fold(name),
  })),
  ...component.cases.flatMap(({ path, title }) =>
    [title, path.split('/')[1]].map((name) => ({ component, word: fold(name), path })),
  ),
  ...component.keywords.split(/\s+/).map((name) => ({ component, word: fold(name), alias: true })),
])

// Keep standalone English identifiers distinct from words like "stable".
function positions(input: string, word: string) {
  const result: number[] = []
  for (let i = input.indexOf(word); i >= 0 && result.length < uiItemLimit; i = input.indexOf(word, i + 1)) {
    if (/[a-z0-9]/.test(word[0]) && /[a-z0-9]/.test(input[i - 1] ?? '')) continue
    if (/[a-z0-9]/.test(word.at(-1)!) && /[a-z0-9]/.test(input[i + word.length] ?? '')) continue
    result.push(i)
  }
  return result
}

// Rank the examples of a named component using adjacent Chinese character pairs.
// Keep the documented default when the request gives no further information.
function bestExample(component: UiCatalogEntry, clause: string) {
  const pairs = new Set(Array.from(clause.matchAll(/(?=(\p{Script=Han}{2}))/gu), (m) => m[1]))
  let best = component.cases[0].path
  let high = 0
  if (clause === fold(component.label) || clause === fold(component.id)) return best
  if (
    component.id === 'Upload' &&
    !/粘贴|剪贴板|分片|断点|续传|暂停|重试/.test(clause) &&
    clause.includes('上传文件')
  )
    return best
  for (const { path, title, hint } of component.cases) {
    let score = 0
    for (const pair of pairs) score += title.includes(pair) ? 3 : hint.includes(pair) ? 1 : 0
    if (score > high) {
      best = path
      high = score
    }
  }
  return best
}

function matchClause(clause: string) {
  const hits = terms.flatMap((term) => {
    if (term.alias && term.word.length < 3 && clause !== term.word) return []
    return positions(clause, term.word).map((start) => ({ ...term, start, end: start + term.word.length }))
  })
  // A component name can disambiguate identical case names in different chapters.
  const context = new Set(hits.filter((h) => !h.path && !h.alias).map((h) => h.component))
  hits.sort(
    (a, b) =>
      b.word.length - a.word.length ||
      Number(!!a.alias) - Number(!!b.alias) ||
      Number(context.has(b.component)) - Number(context.has(a.component)),
  )
  const matches: typeof hits = []
  for (const hit of hits) {
    if (!matches.some((item) => item.start < hit.end && hit.start < item.end)) matches.push(hit)
  }
  matches.sort((a, b) => a.start - b.start)
  const direct = matches.some((m) => !m.alias)
  return matches.flatMap(({ path, component, alias, word }) => {
    if (path) return [path]
    const named = matches.find((m) => m.component === component && m.path)
    if (named?.path) return [named.path]
    const mode = requestedMode(component.id, clause)
    if (mode) return [component.cases.find((c) => c.mode === mode)!.path]
    if (alias && direct && word.length < 4) return []
    return [bestExample(component, clause)]
  })
}

/** Resolve a local, free-text request to registered example paths in mention order. */
export function suggestExamples(intent: string, limit = uiItemLimit): string[] {
  const count = Number.isFinite(limit) ? Math.min(uiItemLimit, Math.max(0, Math.trunc(limit))) : uiItemLimit
  if (count === 0) return []
  const exact = exactExamples.get(fold(intent))
  if (exact) return [exact]
  const paths = new Set<string>()
  const toolkit = intent
    .trim()
    .replace(/^(?:添加|加入|展示|试用)\s*/, '')
    .replace(/(?:示例|套件)$/, '')
  if (/^(?:AI\s*)?(?:数据与事件编排|联动调试与验收)$/i.test(toolkit)) {
    const tools = toolkit.includes('编排')
      ? ['FieldExplorer', 'TransformEditor', 'ConditionEditor', 'ActionChain']
      : ['StateInspector', 'BreakpointDebugger', 'ScenarioRunner', 'VersionCompare']
    return uiCatalog
      .filter((c) => tools.includes(c.id))
      .slice(0, count)
      .map((c) => c.cases[0].path)
  }
  if (
    /^(?:添加|加入|展示|试用)?\s*(?:AI\s*组装组件|可视化编辑与调试)(?:体系|示例|套件)?$/i.test(intent.trim())
  )
    return uiCatalog
      .filter((c) => c.chapter === assemblyChapter)
      .slice(0, count)
      .map((c) => c.cases[0].path)
  if (/^(?:添加|加入|展示|试用)?\s*AI\s*布局(?:组件)?(?:体系|示例|套件)?$/i.test(intent.trim()))
    return uiCatalog
      .filter((c) => c.chapter === workspaceChapter)
      .slice(0, count)
      .map((c) => c.cases[0].path)
  if (
    /^(?:AI\s*)?(?:对话自由组合|搭建对话界面|组合聊天界面|对话组合示例|智能对话界面|聊天助手界面)$/i.test(
      intent.trim(),
    )
  )
    return ['Sender/ChatComposer']
  if (
    /^(?:添加|加入|展示|试用)?\s*ai\s*(?:专属|交互|通用|复合|对话)?\s*(?:ui\s*)?(?:组件)?(?:体系|示例|套件)?$/i.test(
      intent.trim(),
    ) &&
    !/^ai$/i.test(intent.trim())
  )
    return uiCatalog
      .filter((c) => c.chapter.startsWith(intent.includes('复合') ? 'AI 复合组件' : 'AI 通用 UI'))
      .slice(0, count)
      .map((c) => c.cases[0].path)
  const request = fold(intent).replace(/(导入|分析)[ \t]+(?=csv|tsv|json)/g, '$1')
  for (const clause of request.split(/[,，。、;；!?！？\n+]+/)) {
    if (!clause.trim()) continue
    for (const path of matchClause(clause.trim())) {
      paths.add(path)
      if (paths.size === count) return [...paths]
    }
  }
  return [...paths]
}
