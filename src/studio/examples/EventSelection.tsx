import { useState } from 'react'
import { ComponentTree, EventEditor } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情')

export default function EventSelection() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)

  return (
    <div style={frame}>
      <ComponentTree plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <EventEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
    </div>
  )
}
