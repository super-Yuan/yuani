import { BindingPreview } from 'yuani/preview'
import { useState } from 'react'
import { VersionCompare, Button, type PlanVersion } from '../../lib/Primitives.tsx'
import { pageData, parsePagePlan, planPage } from '../../lib/pagePlan.ts'

const layout = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))',
  alignItems: 'start',
  gap: 16 }
const pane = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }
const source = planPage('项目管理')
const data = pageData(source, 4)
const projects = ['星图发布', '电商改版', '渠道试投', '门店调研']
data.rows.forEach((row, index) => {
  row[data.columns.indexOf('项目名称')] = projects[index]
})
const bindings = [
  {
    id: 'filters',
    component: 'Tabs',
    field: '项目状态',
    label: '状态筛选',
    action: 'filter',
    target: 'table' },
  {
    id: 'projects',
    component: 'Tabs',
    field: '项目名称',
    label: '选择项目',
    action: 'select',
    target: 'card' },
  {
    id: 'card',
    component: 'Descriptions',
    field: '项目名称',
    value: '负责人',
    label: '项目详情',
    action: 'select',
    target: 'page' },
]
const plan = parsePagePlan({
  ...source,
  title: '项目追踪',
  filters: [],
  columns: ['项目名称', '项目状态', '负责人'],
  actions: ['detail'],
  rowAction: 'select',
  bindings })
const previous = parsePagePlan({
  ...plan,
  title: '项目台账',
  bindings: bindings.map((b, i) =>
    i === 0 ? { ...b, field: '负责人', label: '负责人筛选', target: 'page', span: 6 } : b,
  ) })
const original = parsePagePlan({
  ...previous,
  columns: ['项目名称', '负责人'],
  bindings: [previous.bindings[0]] })
const versions: PlanVersion[] = [
  { id: 'r2', label: '第二版 · 负责人筛选', plan: previous },
  { id: 'r1', label: '初版 · 项目台账', plan: original },
]
export default function VersionsRestore() {
  const [id, select] = useState('filters')
  const [active, update] = useState(plan)
  return (
    <div style={layout}>
      <div style={pane}>
        <small>点击恢复此版本并确认，右侧页面会恢复到历史方案，仍使用当前数据。</small>
        <VersionCompare
          plan={active}
          data={data}
          versions={versions}
          selectedId={id}
          onSelect={select}
          onRestore={(key) => {
            const saved = versions.find((v) => v.id === key)
            if (saved) {
              update(saved.plan)
              select('filters')
            }
          }}
        />
        <Button variant="secondary" disabled={active === plan} onClick={() => update(plan)}>
          回到当前版
        </Button>
      </div>
      <BindingPreview key={active.title + active.bindings.length} plan={active} data={data} />
    </div>
  )
}
