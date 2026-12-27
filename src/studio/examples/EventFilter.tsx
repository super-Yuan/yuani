import { useState } from 'react'
import { EventEditor, Badge } from '../../lib/Primitives.tsx'
import { planPage, bindingActions } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表')

export default function EventFilter() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const current = plan.bindings[0]
  const peer = plan.bindings.find((item) => item.id === current.target)
  const destination =
    current.target === 'page'
      ? '全页'
      : current.target === 'table'
        ? '主表'
        : peer?.label || peer?.component || current.target
  return (
    <div style={frame}>
      <EventEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <div style={row} role="status">
        <Badge tone="primary">{current.field}</Badge>
        <span>
          {bindingActions[current.action]} → {destination}
        </span>
      </div>
    </div>
  )
}
