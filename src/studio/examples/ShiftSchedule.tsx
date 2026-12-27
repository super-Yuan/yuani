import { useState } from 'react'
import { Button, Calendar, Card, type ScheduleEvent } from '../../lib/Primitives.tsx'

const shifts: ScheduleEvent[] = [
  {
    id: 'night',
    title: '夜间观测',
    start: '2026-10-18T22:00',
    end: '2026-10-19T03:00',
    location: '主观测室',
    description: '交接望远镜位置与曝光参数。',
  },
  {
    id: 'record',
    title: '数据归档',
    start: '2026-10-19T02:30',
    end: '2026-10-19T04:00',
    location: '档案室',
    description: '按日期核对观测文件数量。',
  },
  {
    id: 'stop',
    title: '设备检查',
    start: '2026-10-19T04:00',
    end: '2026-10-19T05:00',
    location: '控制室',
  },
]
export default function ShiftSchedule() {
  const [current, pick] = useState<string | null>('night')
  const [done, check] = useState<string[]>([])
  const entries = shifts.map(
    (item): ScheduleEvent => ({
      ...item,
      tone: done.includes(item.id) ? 'success' : item.id === 'record' ? 'warning' : 'primary',
      title: item.title + (done.includes(item.id) ? ' · 已交接' : ''),
    }),
  )
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>观测站交接班</strong>
        <span role="status">
          已交接 {done.length} / {entries.length}
        </span>
        <Button
          disabled={!current}
          onClick={() => {
            if (current)
              check(done.includes(current) ? done.filter((id) => id !== current) : [...done, current])
          }}
        >
          {current && done.includes(current) ? '撤回交接' : '确认交接'}
        </Button>
      </div>
      <Calendar
        mode="schedule"
        events={entries}
        defaultValue="2026-10-19"
        defaultView="day"
        selectedId={current}
        onEventSelect={(event) => pick(event?.id ?? null)}
      />
    </Card>
  )
}
