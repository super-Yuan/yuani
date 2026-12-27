import { useState } from 'react'
import { Guitar, Check, Undo2 } from 'lucide-react'
import { Badge, Button, Calendar, Card, Progress } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const goal = 7
export default function PracticeCalendar() {
  const [day, choose] = useState('2026-09-10')
  const [days, record] = useState(['2026-09-01', '2026-09-03', '2026-09-05', '2026-09-08'])
  const marks = Object.fromEntries(days.map((d) => [d, '已练习 20 分钟']))
  const finished = days.includes(day)
  return (
    <Card style={stack}>
      <div style={row}>
        <Guitar aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>吉他练习</strong>
        <Badge tone={days.length >= goal ? 'success' : 'primary'}>
          {days.length >= goal ? '目标达成' : '目标 7 天'}
        </Badge>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <span style={{ ...row, ...muted, justifyContent: 'space-between' }} aria-live="polite">
          <span>已打卡 {days.length} 天</span>
          <span>累计 {days.length * 20} 分钟</span>
        </span>
        <Progress
          aria-label="练习目标"
          value={Math.min(days.length, goal)}
          max={goal}
          tone={days.length >= goal ? 'success' : 'primary'}
          showLabel={false}
        />
      </div>
      <Calendar
        aria-label="练习打卡"
        value={day}
        min="2026-09-01"
        max="2026-09-30"
        onChange={choose}
        marks={marks}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>9 月 {Number(day.slice(-2))} 日 · 20 分钟</span>
        <Button
          style={{ flex: '1 auto', paddingInline: 8 }}
          variant={finished ? 'secondary' : 'primary'}
          onClick={() => record(finished ? days.filter((date) => date !== day) : [...days, day])}
        >
          {finished ? <Undo2 size={15} aria-hidden /> : <Check size={15} aria-hidden />}
          {finished ? '撤销打卡' : '记录练习'}
        </Button>
      </div>
    </Card>
  )
}
