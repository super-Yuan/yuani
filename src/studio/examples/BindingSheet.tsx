import { useState } from 'react'
import { BindingEditor, Badge } from '../../lib/Primitives.tsx'
import { planPage, pageData } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情')
const data = pageData(initial, 6)
export default function BindingSheet() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const item = plan.bindings.find((b) => b.id === selectedId)
  return (
    <div style={frame}>
      <BindingEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} data={data} />
      {item && (
        <div style={row} role="status">
          <Badge tone="primary">{item.field}</Badge>
          {data.rows.slice(0, 3).map((r, i) => (
            <span key={i}>{r[data.columns.indexOf(item.field)] || '—'}</span>
          ))}
        </div>
      )}
    </div>
  )
}
