import { useState } from 'react'
import { LayoutEditor, Badge } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')

export default function LayoutArrange() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)

  return (
    <div style={frame}>
      <LayoutEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <div
        style={{ ...frame, gridTemplateColumns: 'repeat(12,minmax(0,1fr))', gap: 8 }}
        aria-label="布局预览"
      >
        {plan.bindings.map((item, index) => (
          <div
            key={item.id}
            style={{
              gridColumn: 'span ' + item.span,
              padding: 10,
              overflowWrap: 'anywhere',
              borderRadius: 10,
              background: item.id === selectedId ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
            }}
          >
            <Badge tone={item.id === selectedId ? 'primary' : 'neutral'}>{index + 1}</Badge>{' '}
            {item.label || item.field} · {item.span}/12
          </div>
        ))}
      </div>
    </div>
  )
}
