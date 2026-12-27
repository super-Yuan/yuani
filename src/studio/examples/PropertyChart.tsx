import { useState } from 'react'
import { PropertyPanel, Badge } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const aggregate: Record<string, string> = {
  sum: '合计',
  count: '计数',
  average: '平均',
  min: '最小',
  max: '最大',
}
export default function PropertyChart() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const target = plan.bindings[0]
  return (
    <div style={frame}>
      <PropertyPanel plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <div style={row} role="status">
        <Badge tone="primary">当前设置</Badge>
        <span>
          {target.field} · {target.value || '记录数'} · {aggregate[target.aggregate]} · {target.span}/12
        </span>
      </div>
    </div>
  )
}
