import { useState } from 'react'
import { DataLineage, Badge } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')

export default function LineageFields() {
  const [selectedId, select] = useState(initial.bindings[0].id)
  const item = initial.bindings.find((b) => b.id === selectedId)
  return (
    <div style={frame}>
      <DataLineage plan={initial} selectedId={selectedId} onSelect={select} />
      <div style={row} role="status">
        <Badge tone="primary">{item?.component || (selectedId === 'table' ? '主表' : '页面')}</Badge>
        <span>
          {item ? [item.field, item.value].filter(Boolean).join(' · ') : initial.columns.join(' · ')}
        </span>
      </div>
    </div>
  )
}
