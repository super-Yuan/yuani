import { useState } from 'react'
import { PropertyPanel, Button } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表')

export default function PropertyTitles() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('page')

  return (
    <div style={frame}>
      <div style={row}>
        <strong>{plan.title}</strong>
        <span role="status">{plan.bindings.map((b) => b.label || b.component).join(' · ')}</span>
        <Button variant="secondary" disabled={plan === initial} onClick={() => save(initial)}>
          恢复标题
        </Button>
      </div>
      <PropertyPanel plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
    </div>
  )
}
