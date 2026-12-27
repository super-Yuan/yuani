import { useState } from 'react'
import { DataLineage, BindingEditor } from '../../lib/Primitives.tsx'
import { planPage, pageData } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const data = pageData(initial, 6)
export default function LineageBinding() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)

  return (
    <div style={frame}>
      <DataLineage plan={plan} selectedId={selectedId} onSelect={select} />
      <BindingEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} data={data} />
    </div>
  )
}
