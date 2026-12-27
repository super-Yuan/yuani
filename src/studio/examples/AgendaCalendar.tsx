import { useState } from 'react'
import { CalendarDays, Check, Clock3, Undo2 } from 'lucide-react'
import { Badge, Button, Calendar, Card } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const sessions = [
  { day: '2026-08-05', time: '09:30', name: '选题讨论', room: '松林会议室' },
  { day: '2026-08-12', time: '14:00', name: '秋季刊封面评审', room: '三楼工作室' },
  { day: '2026-08-14', time: '16:30', name: '插画交稿', room: '线上协作' },
  { day: '2026-08-19', time: '10:00', name: '专栏校对', room: '阅览室' },
  { day: '2026-08-24', time: '13:30', name: '印前打样', room: '印务中心' },
  { day: '2026-09-02', time: '11:00', name: '读者见面会', room: '南岸书店' },
]
const marks = Object.fromEntries(sessions.map((s) => [s.day, s.name]))

export default function AgendaCalendar() {
  const [day, select] = useState(sessions[1].day)
  const [done, update] = useState([sessions[0].day])
  const event = sessions.find((s) => s.day === day)
  const finished = done.includes(day)
  const next = sessions.find((s) => s.day > day) ?? sessions[0]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
    .agenda-session{animation:agenda-reveal var(--yuani-duration-slow) var(--yuani-ease-out)}
    @keyframes agenda-reveal{from{opacity:0;translate:0 6px}}
   }`}</style>
      <div style={row}>
        <CalendarDays aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>编辑部日程</strong>
        <Badge tone={done.length === sessions.length ? 'success' : 'primary'}>
          已完成 {done.length} / {sessions.length}
        </Badge>
      </div>
      <Calendar aria-label="编辑部日程" value={day} onChange={select} marks={marks} />
      <div aria-live="polite">
        <div
          className="agenda-session"
          key={day}
          style={{ ...stack, gap: 6, borderLeft: '3px solid var(--yuani-chart-2)', paddingLeft: 12 }}
        >
          <div style={row}>
            <strong style={{ fontSize: 15, textDecoration: finished ? 'line-through' : undefined }}>
              {event?.name ?? '当日暂无安排'}
            </strong>
            {finished && <Badge tone="success">已完成</Badge>}
          </div>
          <span style={{ ...row, ...muted }}>
            <Clock3 size={14} aria-hidden />
            {day.slice(5).replace('-', ' / ')}{' '}
            {event ? event.time + ' · ' + event.room : '可选择带圆点的日期'}
          </span>
        </div>
      </div>
      <div style={row}>
        <Button
          variant="secondary"
          style={{ flex: '1 auto', paddingInline: 8 }}
          onClick={() => select(next.day)}
        >
          {next.day > day ? '下一日程' : '首个日程'}
        </Button>
        {event && (
          <Button
            style={{ flex: '1 auto', paddingInline: 8 }}
            onClick={() => update(finished ? done.filter((d) => d !== day) : [...done, day])}
          >
            {finished ? <Undo2 aria-hidden size={15} /> : <Check aria-hidden size={15} />}
            {finished ? '撤销完成' : '标为完成'}
          </Button>
        )}
      </div>
    </Card>
  )
}
