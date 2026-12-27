import { bindingLimit, boundTypes, type PageBinding } from './bindings.ts'
import { workspaceTopics } from './uiTopics.ts'
export type WorkspaceKind = (typeof workspaceTopics)[number]['id']
export const workspaceLabels = Object.fromEntries(workspaceTopics.map((t) => [t.id, t.label])) as Record<
  WorkspaceKind,
  string
>
export const workspaceKinds = Object.keys(workspaceLabels) as WorkspaceKind[]
export function isWorkspaceKind(id: string): id is WorkspaceKind {
  return Object.hasOwn(workspaceLabels, id)
}

export const regionLabels = {
  header: '顶部',
  navigation: '导航区',
  main: '主区',
  aside: '侧栏',
  footer: '底部',
} as const
export type RegionName = keyof typeof regionLabels
export const regionNames = Object.keys(regionLabels) as RegionName[]
export const copilotModes = ['push', 'overlay', 'floating', 'embedded'] as const
export type WorkspacePlan = {
  component: WorkspaceKind
  regions: Partial<Record<RegionName, string[]>>
  mode?: (typeof copilotModes)[number]
}
export function workspaceRegions(kind: WorkspaceKind): RegionName[] {
  return ['Copilot', 'AiDock', 'AiInspector', 'AiWelcome'].includes(kind)
    ? ['main', 'aside', 'footer']
    : regionNames.slice()
}
export function regionFor(workspace: WorkspacePlan, id: string) {
  return regionNames.find((r) => workspace.regions[r]?.includes(id))
}
export function workspaceRegionLabel(kind: WorkspaceKind, r: RegionName) {
  if (kind === 'CompareLayout' && (r === 'main' || r === 'aside')) return r === 'main' ? '对照 A' : '对照 B'
  if (kind === 'ChatLayout')
    return {
      main: '消息',
      navigation: '会话',
      aside: '资料',
      footer: '输入区',
      header: '顶部',
    }[r]
  if (kind === 'AiCanvas')
    return {
      main: '画布',
      navigation: '对话',
      aside: '检查',
      footer: '操作区',
      header: '顶部',
    }[r]
  if (kind === 'AiInspector' && r === 'aside') return '检查区'
  if ((kind === 'Copilot' || kind === 'AiDock') && r === 'aside') return '助手区'
  return regionLabels[r]
}

function slotFor(k: WorkspaceKind, b: PageBinding): RegionName {
  const id = b.component
  if (id === 'Sender') return 'footer'
  if (k === 'Copilot' || k === 'AiDock' || k === 'AiInspector')
    return boundTypes.get(id)?.ai ||
      [
        'Descriptions',
        'TextDiff',
        'JsonViewer',
        'FilePreview',
        'Statistic',
        'ContextPicker',
        'Sources',
      ].includes(id)
      ? 'aside'
      : 'main'
  if (k === 'AiWelcome') return id === 'Prompts' || id === 'AiCommand' ? 'aside' : 'main'
  if (k === 'CompareLayout') {
    if (['BlindVote', 'ErrorLabels', 'EvalVerdict', 'MessageActions'].includes(id)) return 'footer'
    if (['Conversations', 'EvalSet'].includes(id)) return 'navigation'
    if (['Prompts', 'ModelPicker', 'ContextPicker'].includes(id)) return 'header'
    return 'main'
  }
  if (['ModelPicker', 'PageHeader', 'TokenUsage'].includes(id)) return 'header'
  if (
    [
      'Conversations',
      'EvalSet',
      'AgentPlan',
      'List',
      'Tree',
      'NavigationMenu',
      'KnowledgeSearch',
      'Prompts',
    ].includes(id)
  )
    return 'navigation'
  if (k === 'AiCanvas' && ['Assistant', 'MessageList', 'Bubble'].includes(id)) return 'navigation'
  if (
    [
      'Sources',
      'ContextPicker',
      'Descriptions',
      'Citation',
      'Confidence',
      'RiskCheck',
      'ErrorLabels',
      'EvalRubric',
      'EvalVerdict',
      'HumanHandoff',
      'ChangeSet',
      'MessageActions',
      'AgentTrace',
      'TokenUsage',
    ].includes(id)
  )
    return 'aside'
  return 'main'
}

function object(value: unknown): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value))
  )
}
// Explicit plans are strict. A trusted in-progress edit can drop references to
// removed bindings. Newly added IDs always receive a region exactly once.
export function parseWorkspace(raw: unknown, bindings: PageBinding[], prune = false): WorkspacePlan {
  if (
    !object(raw) ||
    Object.keys(raw).some((key) => !['component', 'regions', 'mode'].includes(key)) ||
    typeof raw.component !== 'string' ||
    !isWorkspaceKind(raw.component)
  )
    throw Error('工作空间布局不可用，请选择已注册的布局组件。')
  const kind = raw.component
  const result: WorkspacePlan = { component: kind, regions: {} }
  if (Object.hasOwn(raw, 'mode')) {
    if (kind !== 'Copilot' || !copilotModes.some((m) => m === raw.mode)) throw Error('侧边助手模式无效。')
    result.mode = raw.mode as WorkspacePlan['mode']
  }
  const regions = Object.hasOwn(raw, 'regions') ? raw.regions : {}
  const allowed = workspaceRegions(kind)
  if (!object(regions) || Object.keys(regions).some((key) => !allowed.some((r) => r === key)))
    throw Error('布局区域不受支持。')
  const ids = new Set(bindings.map((b) => b.id))
  const used = new Set<string>()
  for (const key of allowed) {
    if (!Object.hasOwn(regions, key)) continue
    const refs = regions[key]
    if (!Array.isArray(refs) || refs.length > bindingLimit + 1) throw Error('布局区域应为组件编号列表。')
    for (const ref of refs) {
      if (typeof ref !== 'string' || used.has(ref)) throw Error('同一个组件不能重复放入布局区域。')
      if (ref === 'table') {
        if (key === 'footer' || key === 'header') throw Error('主表应放在内容区。')
      } else if (!ids.has(ref)) {
        if (prune) continue
        throw Error('布局引用了不存在的组件编号。')
      }
      used.add(ref)
      ;(result.regions[key] ??= []).push(ref)
    }
  }
  for (const b of bindings) {
    if (used.has(b.id)) continue
    let region = slotFor(kind, b)
    if (
      kind === 'CompareLayout' &&
      region === 'main' &&
      (result.regions.main?.length ?? 0) > (result.regions.aside?.length ?? 0)
    )
      region = 'aside'
    ;(result.regions[region] ??= []).push(b.id)
  }
  if (!used.has('table') && !allowed.includes('navigation')) (result.regions.main ??= []).push('table')
  return result
}

export function composeWorkspace(kind: WorkspaceKind, bindings: PageBinding[]): WorkspacePlan {
  const workspace = parseWorkspace({component: kind}, bindings)
  if (!workspace.regions.main?.length) moveRegion(workspace, 'table', 'main')
  return workspace
}
export function moveRegion(workspace: WorkspacePlan, id: string, region: RegionName | 'below') {
  for (const key of regionNames) {
    const refs = workspace.regions[key]
    if (!refs?.includes(id)) continue
    const kept = refs.filter((ref) => ref !== id)
    if (kept.length) workspace.regions[key] = kept
    else delete workspace.regions[key]
  }
  if (region !== 'below') (workspace.regions[region] ??= []).push(id)
}
