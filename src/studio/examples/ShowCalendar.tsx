import { useState } from 'react'
import { TicketCheck, Ticket } from 'lucide-react'
import { Badge, Button, Calendar, Card, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const full = ['2026-10-03', '2026-10-05', '2026-10-10', '2026-10-11']
export default function ShowCalendar() {
  const [day, choose] = useState('2026-10-08')
  const [time, pick] = useState('14:00')
  const [ticket, book] = useState<{ day: string; time: string }>()
  const soldOut = full.includes(day)
  const active = day === ticket?.day && time === ticket.time
  const date = (day: string) => '10 月 ' + Number(day.slice(-2)) + ' 日'
  return (
    <Card style={stack}>
      <div
        style={{
          ...row,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 12,
          padding: 16,
          color: '#fdf2e2',
          background: '#1f3652',
        }}
      >
        <svg
          width="42%"
          height="100%"
          viewBox="0 0 152 88"
          style={{ position: 'absolute', right: 0, bottom: 0 }}
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden
        >
          <circle cx="116" cy="32" r="28" fill="#f29c6a" />
          <path d="M0 94 95 34 152 65V94" fill="#78bbb9" />
          <path d="M48 92 126 51 163 71V92" fill="#e9e1cc" />
          <path d="M101 92 170 60V92" fill="#cc664b" />
        </svg>
        <div style={{ ...stack, gap: 4, position: 'relative' }}>
          <strong style={{ fontSize: 18, letterSpacing: 3 }}>山海之间</strong>
          <span style={{ ...muted, color: 'inherit' }}>版画展 · 10.02 — 10.18</span>
        </div>
      </div>
      <Calendar
        aria-label="展览日期"
        min="2026-10-02"
        max="2026-10-18"
        value={day}
        onChange={choose}
        marks={ticket ? { [ticket.day]: '已预约 ' + ticket.time } : undefined}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>{date(day)}入场</strong>
        <Badge tone={soldOut ? 'warning' : 'success'}>{soldOut ? '当日已满' : '可预约'}</Badge>
      </div>
      <Segmented
        aria-label="入场时间"
        block
        options={['10:00', '14:00', '16:00']}
        disabled={soldOut}
        value={time}
        onChange={pick}
      />
      <Button
        disabled={soldOut}
        variant={active ? 'secondary' : 'primary'}
        onClick={() => book(active ? undefined : { day, time })}
      >
        {active ? <TicketCheck size={17} aria-hidden /> : <Ticket size={17} aria-hidden />}
        {active ? '取消预约' : ticket ? '改约此场' : '预约场次'}
      </Button>
      <span style={muted} role="status">
        {ticket
          ? '已预约 ' + date(ticket.day) + ' ' + ticket.time + '，可更换场次。'
          : soldOut
            ? '请选择其他日期。'
            : '每人可预约一场，选择入场时间后确认。'}
      </span>
    </Card>
  )
}
