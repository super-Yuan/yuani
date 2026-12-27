import { isAssemblyControl } from './uiTopics.ts'
import { responsiveLayout } from './responsive.ts'
import { caseKeywords, uiCatalog, suggestExamples } from './uiCatalog.ts'
import { parseUiPlan, uiItemLimit, type UiPlan } from './uiPlan.ts'
export { uiCatalog, suggestExamples, type UiCatalogEntry } from './uiCatalog.ts'
export {
  uiItemLimit,
  uiPlanSchema,
  applyUiChange,
  parseUiPlan,
  type UiChange,
  type UiPlan,
} from './uiPlan.ts'

// Expose only the selected demos and public API, never local files or live form values.
export function getUiContext(value: UiPlan) {
  const plan = parseUiPlan(value)
  const selected = new Set(plan.items)
  const components = uiCatalog
    .filter((c) => c.cases.some((item) => selected.has(item.path)))
    .map((c) => ({
      ...c,
      cases: c.cases.filter((item) => selected.has(item.path)),
      modes: c.modes?.filter((m) => c.cases.some((item) => selected.has(item.path) && item.mode === m.value)),
    }))
  return {
    package: 'yuani',
    imports: [
      'yuani/ui',
      'yuani/ui.css',
      ...(components.some((c) => isAssemblyControl(c.id)) ? ['yuani/page'] : []),
      ...(components.some((c) => c.id === 'DataExplorer') ? ['yuani/tabular'] : []),
    ],
    plan,
    responsive: responsiveLayout,
    components,
    rules: [
      '仅使用提供的组件和已注册的用例路径。items 决定显示顺序，不可重复，最多 ' + uiItemLimit + ' 项。',
      'layout 为 auto 时自适应分栏，为 stack 时纵向排列。只返回 version、layout 和 items。',
      '响应式布局由容器决定。auto 在 ' +
        responsiveLayout.pairingFrom +
        'px 起可并排两列，span 为 full 的组件独占一行。保留原始任务顺序，不生成设备专用副本。',
      '示例数据属于各自的预览。不要在方案中传入脚本、文件、密钥或用户数据。',
    ],
  }
}
function layoutFor(intent: string, fallback: UiPlan['layout']) {
  if (/单列|一列|上下排列|纵向排列/.test(intent)) return 'stack'
  if (/自适应|左右排列|并排|分栏/.test(intent)) return 'auto'
  return fallback
}
export function planForIntent(intent: string, layout: UiPlan['layout'] = 'auto'): UiPlan {
  const items = suggestExamples(intent, uiItemLimit)
  if (!items.length) throw new Error('没有找到合适的用例。试试组件名、场景名，或从目录手动添加。')
  return parseUiPlan({ version: 1, layout: layoutFor(intent, layout), items })
}

// A plain description starts a new plan. Explicit edits keep unrelated previews mounted.
export function reviseUiPlan(plan: UiPlan, instruction: string): UiPlan {
  const current = parseUiPlan(plan)
  const intent = instruction.trim().replace(/^(?:请帮我|请|帮我)\s*/, '')
  const layout = layoutFor(intent, current.layout)
  if (
    /^(?:改成|切换为|切换到|改为)?(?:单列|一列|纵向排列|上下排列|自适应|左右排列|并排|分栏)(?:布局|显示)?[。！! ]*$/.test(
      intent,
    )
  ) {
    return { ...current, layout }
  }
  const command = intent.match(/^(?:再)?(添加|增加|加入|追加|加上|加|移除|删除|去掉)\s*(.*)$/)
  if (!command) return planForIntent(intent, current.layout)
  const matches = planForIntent(command[2], layout).items
  if (!['移除', '删除', '去掉'].includes(command[1])) {
    return parseUiPlan({ ...current, layout, items: [...current.items, ...matches] })
  }
  const items = current.items.slice()
  for (const path of matches) {
    const [id, file] = path.split('/')
    const component = uiCatalog.find((c) => c.id === id)!
    const named = component.cases.find((c) => c.path === path)!
    const request = command[2].normalize('NFKC').toLowerCase()
    const explicit = [named.title, file, ...caseKeywords(file)].some((word) =>
      request.includes(word.normalize('NFKC').toLowerCase()),
    )
    const same = items.filter((k) => k.startsWith(id + '/'))
    const modeMatches = same.filter((k) => component.cases.find((c) => c.path === k)?.mode === named.mode)
    const target = explicit
      ? path
      : same.length === 1
        ? same[0]
        : modeMatches.length === 1
          ? modeMatches[0]
          : undefined
    if (!target || !items.includes(target))
      throw new Error('无法确定要移除的用例，请用当前组合中的用例名称。')
    items.splice(items.indexOf(target), 1)
  }
  return parseUiPlan({ ...current, layout, items })
}
