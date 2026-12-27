import { useState } from 'react'
import { AssemblyDebugger, type AssemblyEvent } from '../../lib/Primitives.tsx'
import { planPage, pageData } from '../../lib/pagePlan.ts'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const initial = planPage('员工管理，按部门用标签页筛选，按状态展示柱状图，加入描述列表')
const data = pageData(initial, 12)
export default function DebugFilter() {
  const [selectedId, select] = useState(initial.bindings[0].id)
  const [events, setEvents] = useState<AssemblyEvent[]>([])
  function run(id: string) {
    const b = initial.bindings.find((item) => item.id === id)
    const index = b ? data.columns.indexOf(b.field) : -1
    const value = data.rows[0][index]
    const matches = data.rows.filter((values) => values[index] === value).length
    const valid = b?.action === 'filter' && index >= 0
    setEvents([
      ...events,
      {
        id: String(events.length + 1),
        time: Date.now(),
        source: id,
        action: b?.action || initial.rowAction,
        target: b?.target || 'page',
        status: valid ? 'ok' : 'ignored',
        message: valid
          ? b.field + '为“' + value + '”时命中 ' + matches + ' / ' + data.rows.length + ' 条记录'
          : '请定位到部门筛选组件后再测试。',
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
