import { useState } from 'react'
import { ComponentTree, Button } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情')

export default function TreeWorkspace() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const [locked, lock] = useState(false)
  return (
    <div style={frame}>
      <div style={row}>
        <Button variant="secondary" onClick={() => lock(!locked)}>
          {locked ? '允许操作' : '锁定结构'}
        </Button>
        <span role="status">
          {plan.title} · {plan.bindings.length} 个组件
        </span>
      </div>
      <ComponentTree
        plan={plan}
        selectedId={selectedId}
        onSelect={select}
        onChange={save}
        disabled={locked}
      />
    </div>
  )
}
