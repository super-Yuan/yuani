import { useState } from 'react'
import { Button, Calendar, Card, type ScheduleEvent } from '../../lib/Primitives.tsx'

const activities: ScheduleEvent[] = [
  {
    id: 'photo',
    title: '毕业摄影展',
    start: '2026-06-08',
    end: '2026-06-13',
    tone: 'success',
    location: '图书馆一楼',
    description: '6 月 8 日至 12 日开放。',
  },
  {
    id: 'lecture',
    title: '摄影讲座',
    start: '2026-06-10T14:00',
    end: '2026-06-10T15:30',
    location: '报告厅',
  },
  {
    id: 'talk',
    title: '校友分享',
    start: '2026-06-17T10:00',
    end: '2026-06-17T11:30',
    location: '北楼 102',
  },
  {
    id: 'music',
    title: '草坪音乐会',
    start: '2026-06-20T18:00',
    end: '2026-06-20T20:00',
    tone: 'success',
    location: '东草坪',
  },
  {
    id: 'art',
    title: '手作市集',
    start: '2026-06-27',
    end: '2026-06-29',
    tone: 'success',
    location: '学生活动中心',
  },
]
export default function CampusSchedule() {
  const [category, select] = useState('全部')
  const [day, setDay] = useState('2026-06-10')
  const items = activities.filter(
    (event) => category === '全部' || (category === '文艺') === (event.tone === 'success'),
  )
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>校园活动</strong>
        {['全部', '文艺', '讲座'].map((name) => (
          <Button
            key={name}
            variant={category === name ? 'primary' : 'secondary'}
            aria-pressed={category === name}
            onClick={() => {
              select(name)
              setDay('2026-06-10')
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <Calendar
        mode="schedule"
        aria-label="校园活动月历"
        value={day}
        onChange={setDay}
        events={items}
        defaultView="month"
      />
      <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
        选中活动日期，再点击下方日程查看地点和说明。
      </span>
    </Card>
  )
}
