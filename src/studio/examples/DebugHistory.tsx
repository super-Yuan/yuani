import { useState } from 'react'
import { AssemblyDebugger, type AssemblyEvent } from '../../lib/Primitives.tsx'
import { planPage } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('项目管理，按负责人展示柱状图汇总预算，按项目状态用标签页筛选，展示项目名称列表')
const examples: AssemblyEvent[] = initial.bindings.map((b, i) => ({
  id: b.id,
  source: b.id,
  action: b.action,
  target: b.target,
  time: Date.UTC(2026, 1, 8, 3, 26, i),
  status: i === 0 ? 'ok' : i === 1 ? 'error' : 'ignored',
  message: i === 0 ? '筛选后剩余 2 条记录。' : i === 1 ? '状态字段缺少匹配值。' : '未选择项目，跳过定位。',
}))
export default function DebugHistory() {
  const [selectedId, select] = useState(initial.bindings[0].id)
  const [events, setEvents] = useState<AssemblyEvent[]>(examples)
  function run(id: string) {
    const b = initial.bindings.find((item) => item.id === id)
    setEvents([
      ...events,
      {
        id: 'test-' + events.length,
        time: Date.now(),
        source: id,
        action: b?.action || initial.rowAction,
        target: b?.target || 'page',
        status: 'ok',
        message: '已在当前页面中定位事件路径。',
      },
    ])
  }
  return (
    <div style={frame}>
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
