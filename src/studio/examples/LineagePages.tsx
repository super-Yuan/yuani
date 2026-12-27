import { useState } from 'react'
import { DataLineage, Button } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情')
const knowledge = planPage('知识库聊天界面，左侧会话列表，中间消息列表，右侧引用来源，底部发送框')
export default function LineagePages() {
  const [plan, save] = useState(initial)
  const [selectedId, select] = useState(initial.bindings[0].id)
  function switchPage(next: typeof initial) {
    save(next)
    select(next.bindings[0].id)
  }
  return (
    <div style={frame}>
      <div style={row}>
        <Button variant={plan === initial ? 'primary' : 'secondary'} onClick={() => switchPage(initial)}>
          项目工作台
        </Button>
        <Button variant={plan === knowledge ? 'primary' : 'secondary'} onClick={() => switchPage(knowledge)}>
          知识库聊天
        </Button>
      </div>
      <DataLineage plan={plan} selectedId={selectedId} onSelect={select} />
    </div>
  )
}
