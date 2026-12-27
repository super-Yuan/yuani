import { useState } from 'react'
import { ComponentTree, Button, Badge } from '../../lib/Primitives.tsx'
import { planPage, type PagePlan } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')

export default function TreeHistory() {
  const [stack, replace] = useState([initial])
  const [position, move] = useState(0)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const plan = stack[position]
  function show(index: number) {
    const visible = stack[index].bindings.some((b) => b.id === selectedId)
    if (!visible) select('page')
    move(index)
  }
  function save(next: PagePlan) {
    replace([...stack.slice(0, position + 1), next])
    move(position + 1)
  }
  return (
    <div style={frame}>
      <div style={row}>
        <Badge tone="primary">
          版本 {position + 1} / {stack.length}
        </Badge>
        <Button variant="secondary" disabled={!position} onClick={() => show(position - 1)}>
          撤销
        </Button>
        <Button
          variant="secondary"
          disabled={position === stack.length - 1}
          onClick={() => show(position + 1)}
        >
          重做
        </Button>
      </div>
      <ComponentTree plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
    </div>
  )
}
