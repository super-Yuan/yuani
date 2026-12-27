import { useState } from 'react'
import { EventEditor, DataLineage } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表')

export default function EventTrace() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)

  return (
    <div style={frame}>
      <EventEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <DataLineage plan={plan} selectedId={selectedId} onSelect={select} />
    </div>
  )
}
