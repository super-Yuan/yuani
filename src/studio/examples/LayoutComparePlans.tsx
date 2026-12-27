import { useState } from 'react'
import { LayoutEditor, Button, Badge } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('知识库聊天界面，左侧会话列表，中间消息列表，右侧引用来源，底部发送框')

export default function LayoutComparePlans() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  const [snapshot, store] = useState(initial)
  const changed = JSON.stringify(plan) !== JSON.stringify(snapshot)
  return (
    <div style={frame}>
      <LayoutEditor plan={plan} selectedId={selectedId} onSelect={select} onChange={save} />
      <div style={row}>
        <Badge tone={changed ? 'warning' : 'success'}>{changed ? '有未保存调整' : '与已存版本一致'}</Badge>
        <Button variant="secondary" disabled={!changed} onClick={() => store(plan)}>
          保存版本
        </Button>
        <Button
          disabled={!changed}
          onClick={() => {
            save(snapshot)
            select(snapshot.bindings[0].id)
          }}
        >
          恢复版本
        </Button>
      </div>
    </div>
  )
}
