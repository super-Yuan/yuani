import { useState } from 'react'
import { BindingEditor, Button } from '../../lib/Primitives.tsx'
import { planPage, inferBinding, parsePagePlan, pageData } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const input = inferBinding(initial, 'NumberInput', '预算 写回')
const editable = parsePagePlan({ ...initial, bindings: [...initial.bindings, input] })
const data = pageData(editable, 4)
export default function BindingWrite() {
  const [plan, save] = useState(editable)
  const [selectedId, select] = useState(input.id)
  const [locked, lock] = useState(false)
  return (
    <div style={frame}>
      <div style={row}>
        <Button variant="secondary" onClick={() => lock(!locked)}>
          {locked ? '允许调整' : '锁定配置'}
        </Button>
        <span>{locked ? '仅查看' : '仅修改绑定，不会写入示例记录'}</span>
      </div>
      <BindingEditor
        plan={plan}
        selectedId={selectedId}
        onSelect={select}
        onChange={save}
        data={data}
        disabled={locked}
      />
    </div>
  )
}
