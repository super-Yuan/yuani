import { useState } from 'react'
import { BindingEditor, Button } from '../../lib/Primitives.tsx'
import { planPage, pageData } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const data = pageData(initial, 8)
export default function BindingChart() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const chart = plan.bindings[0]
  return (
    <div style={frame}>
      <div style={row}>
        <strong>项目预算</strong>
        <Button variant="secondary" onClick={() => save(initial)}>
          恢复分组
        </Button>
      </div>
      <BindingEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} data={data} />
      <span role="status">
        按{chart.field}分组 · {chart.value || '记录数'} · {chart.aggregate}
      </span>
    </div>
  )
}
