import { isAssemblyControl } from './uiTopics.ts'
import { responsiveLayout } from './responsive.ts'
import { uiCatalog } from './uiCatalog.ts'
import { parseUiPlan, uiItemLimit, type UiPlan } from './uiPlan.ts'
export { uiCatalog, type UiCatalogEntry } from './uiCatalog.ts'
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
    package: 'yuani-react',
    imports: [
      'yuani-react/ui',
      'yuani-react/ui.css',
      ...(components.some((c) => isAssemblyControl(c.id)) ? ['yuani-react/page'] : []),
      ...(components.some((c) => c.id === 'DataExplorer') ? ['yuani-react/tabular'] : []),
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
