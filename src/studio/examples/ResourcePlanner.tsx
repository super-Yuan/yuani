import { useState } from 'react'
import { Calendar, Card, Button, type ScheduleEvent } from '../../lib/Primitives.tsx'

const initial: ScheduleEvent[] = [
  { id: 'a', title: '新品拍摄', start: '2026-09-09T09:00', end: '2026-09-09T10:30', location: '日光棚' },
  {
    id: 'b',
    title: '布景',
    start: '2026-09-09T10:30',
    end: '2026-09-09T11:30',
    location: '日光棚',
    tone: 'warning',
  },
  {
    id: 'c',
    title: '人物访谈',
    start: '2026-09-09T09:30',
    end: '2026-09-09T11:00',
    location: '录音棚',
    tone: 'success',
  },
]
export default function ResourcePlanner() {
  const [events, change] = useState(initial)
  const [previous, backup] = useState<ScheduleEvent[]>([])
  return (
    <Card style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <div
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <strong>工作室 · 场地预订</strong>
        <Button
          variant="secondary"
          disabled={!previous.length}
          onClick={() => {
            change(previous)
            backup([])
          }}
        >
          撤销调整
        </Button>
      </div>
      <span>拖动预约可换场地。也可聚焦预约，按 Alt + 方向键切换场地或微调 15 分钟。</span>
      <Calendar
        mode="schedule"
        defaultView="resources"
        defaultValue="2026-09-09"
        resources={['日光棚', '录音棚', '摄影棚']}
        events={events}
        onEventMove={(next) => {
          backup(events)
          change(events.map((item) => (item.id === next.id ? next : item)))
        }}
      />
    </Card>
  )
}
