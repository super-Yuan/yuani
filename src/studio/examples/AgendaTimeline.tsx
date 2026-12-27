import { useState } from 'react'
import { Check, Clock3, PenTool, Layers, Image } from 'lucide-react'
import { Badge, Button, Card, EventTimeline } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const sessions = [
  { key: 'line', time: '09:00', title: '轮廓速写', Icon: PenTool, tip: '选一片树叶，观察它的外形。' },
  { key: 'color', time: '10:15', title: '叠色练习', Icon: Layers, tip: '从最浅的颜色开始，叠出叶脉。' },
  { key: 'show', time: '11:30', title: '作品分享', Icon: Image, tip: '给作品命名，分享创作思路。' },
]
export default function AgendaTimeline() {
  const [index, setIndex] = useState(0)
  const done = index === sessions.length
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <Clock3 size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>水彩练习日</strong>
        <Badge tone={done ? 'success' : 'primary'} role="status">
          {done ? '课程完成' : index + ' / 3 已完成'}
        </Badge>
      </div>
      <EventTimeline
        aria-label="练习安排"
        items={sessions.map(({ title, time, Icon, tip, key }, i) => ({
          key,
          title,
          time,
          current: i === index,
          description: i === index ? tip : i < index ? '已打卡' : undefined,
          tone: i < index ? 'success' : i === index ? 'primary' : 'neutral',
          icon: i < index ? <Check /> : <Icon />,
        }))}
      />
      <div style={row}>
        <Button style={{ flex: 1 }} onClick={() => setIndex(done ? 0 : index + 1)}>
          {done ? '重新练习' : '完成打卡'}
        </Button>
        <Button variant="secondary" disabled={!index} onClick={() => setIndex(index - 1)}>
          撤销
        </Button>
      </div>
    </Card>
  )
}
