import { useState } from 'react'
import { AssemblyDebugger, Button, type AssemblyEvent } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const initial = planPage('项目管理，三栏工作空间，左侧按项目名称选择的列表，中间主表，右边选中记录的详情')

export default function DebugFailure() {
  const [selectedId, select] = useState(initial.bindings[0].id)
  const [events, setEvents] = useState<AssemblyEvent[]>([])
  const [online, setOnline] = useState(false)
  function run(id: string) {
    const b = initial.bindings.find((item) => item.id === id)
    setEvents([
      ...events,
      {
        id: String(events.length + 1),
        time: Date.now(),
        source: id,
        action: b?.action || initial.rowAction,
        target: b?.target || 'page',
        status: online ? 'ok' : 'error',
        message: online ? '已收到目标回执。' : '模拟服务不可用，请恢复后再次测试。',
      },
    ])
  }
  return (
    <div style={frame}>
      <div style={row}>
        <Button variant="secondary" onClick={() => setOnline(!online)}>
          {online ? '模拟服务中断' : '恢复目标服务'}
        </Button>
        <span role="status">目标服务{online ? '在线' : '不可用'}</span>
      </div>
      <AssemblyDebugger
        plan={initial}
        selectedId={selectedId}
        onSelect={select}
        events={events}
        onClear={() => setEvents([])}
        onTest={run}
      />
    </div>
  )
}
