import { useState } from 'react'
import { PageNavigator, PropertyPanel } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const pages = [
  { id: 'projects', plan: initial },
  { id: 'team', plan: planPage('团队员工管理，按部门用标签页筛选') },
]
export default function NavigatorTabs() {
  const [entries, setPages] = useState(pages)
  const [activeId, open] = useState(pages[0].id)
  const items = entries.map((p) => ({ id: p.id, title: p.plan.title }))
  const active = entries.find((p) => p.id === activeId) || entries[0]
  return (
    <div style={frame}>
      <PageNavigator items={items} activeId={activeId} onSelect={open} />
      <PropertyPanel
        key={activeId}
        plan={active.plan}
        selectedId="page"
        onChange={(next) => setPages(entries.map((p) => (p.id === activeId ? { ...p, plan: next } : p)))}
      />
    </div>
  )
}
