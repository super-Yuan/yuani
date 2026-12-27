import { useState } from 'react'
import { ComponentTree, PropertyPanel } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表')

export default function TreeInspector() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)

  return (
    <div style={frame}>
      <ComponentTree plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <PropertyPanel plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
    </div>
  )
}
