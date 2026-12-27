import { useState } from 'react'
import { PropertyPanel } from '../../lib/Primitives.tsx'
import { planPage, pageData } from '../../lib/pagePlan.ts'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const data = pageData(initial, 3)
export default function PropertyColumns() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState('table')

  return (
    <div style={frame}>
      <PropertyPanel plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <div style={frame} aria-label="项目列预览">
        {data.rows.map((values, i) => (
          <div key={i} style={{ ...row, background: 'var(--yuani-canvas)', padding: 12, borderRadius: 10 }}>
            {plan.columns.map((column) => (
              <div key={column} style={{ minWidth: 84 }}>
                <small>{column}</small>
                <div>{values[data.columns.indexOf(column)] || '—'}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
