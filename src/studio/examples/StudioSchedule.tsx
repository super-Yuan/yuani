import { useState } from 'react'
import { Button, Calendar, Card, type ScheduleEvent } from '../../lib/Primitives.tsx'

const meetings: ScheduleEvent[] = [
  {
    id: 'kick',
    title: '选题会',
    start: '2026-09-07T09:00',
    end: '2026-09-07T10:30',
    location: '松林会议室',
  },
  {
    id: 'photo',
    title: '布景',
    start: '2026-09-08T10:00',
    end: '2026-09-08T12:00',
    tone: 'success',
    location: '一号棚',
  },
  {
    id: 'art',
    title: '审稿',
    start: '2026-09-09T09:00',
    end: '2026-09-09T11:00',
    location: '二楼编辑部',
    description: '确认封面主图与标题层级。',
  },
  {
    id: 'audio',
    title: '录音',
    start: '2026-09-09T10:00',
    end: '2026-09-09T12:00',
    tone: 'warning',
    location: '录音间',
  },
  {
    id: 'edit',
    title: '后期校对',
    start: '2026-09-10T13:00',
    end: '2026-09-10T14:30',
    tone: 'success',
  },
  {
    id: 'proof',
    title: '样书确认',
    start: '2026-09-11T11:00',
    end: '2026-09-11T12:00',
    tone: 'warning',
  },
]
export default function StudioSchedule() {
  const [extra, book] = useState<ScheduleEvent[]>([])
  const [title, edit] = useState('临时讨论')
  const [selected, pick] = useState<string | null>(null)
  return (
    <Card style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>工作室排期</strong>
        <input
          className="yuani-input"
          aria-label="预约标题"
          value={title}
          maxLength={24}
          style={{ width: 128 }}
          onChange={(e) => edit(e.currentTarget.value)}
        />
        <Button
          variant="secondary"
          disabled={!extra.length}
          onClick={() => {
            book(extra.slice(0, -1))
            pick(null)
          }}
        >
          撤销预约
        </Button>
      </div>
      <Calendar
        mode="schedule"
        aria-label="工作室排期"
        defaultValue="2026-09-09"
        events={[...meetings, ...extra]}
        selectedId={selected}
        onEventSelect={(event) => pick(event?.id ?? null)}
        onSlotSelect={(slot) => {
          const id = 'temp-' + extra.length
          book([
            ...extra,
            { ...slot, id, title: title.trim() || '临时讨论', tone: 'info', location: '共享会议室' },
          ])
          pick(id)
        }}
      />
      <div role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        点选空白时段预约一小时，已新增 {extra.length} 项。
      </div>
    </Card>
  )
}
