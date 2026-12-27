import { useId, useState } from 'react'
import { CircleCheck, PenTool, Users } from 'lucide-react'
import { Badge, Button, Card, DatePicker } from '../../lib/Primitives.tsx'

function dateAfter(days: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days))
    .toISOString()
    .slice(0, 10)
}
const slots = ['10:00', '14:00', '16:00']

export default function StudioBooking() {
  const id = useId()
  const [date, setDate] = useState(() => dateAfter(1))
  const [slot, setSlot] = useState(1)
  const [booked, book] = useState(false)
  const seats = ((Number(date.slice(-2)) + slot) % 5) + 1
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <style>{`
      .workshop-times {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-top:10px}
      .workshop-times button {padding-inline:4px; font-variant-numeric:tabular-nums}
      .workshop-times [aria-pressed=true] {color:var(--yuani-primary); background:var(--yuani-primary-soft); border-color:currentColor}
      @media(prefers-reduced-motion:no-preference){
        .workshop-confirmed svg {animation: workshop-confirm .36s var(--yuani-ease-out)}
        @keyframes workshop-confirm {from{opacity:0;transform:scale(.65) rotate(-15deg)}}
      }
    `}</style>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <PenTool
          size={21}
          color="var(--yuani-primary)"
          style={{
            padding: 10,
            boxSizing: 'content-box',
            flex: 'none',
            background: 'var(--yuani-primary-soft)',
            borderRadius: 10,
          }}
          aria-hidden
        />
        <div>
          <strong style={{ fontSize: 16 }}>图标设计工作坊</strong>
          <div style={{ marginTop: 4, fontSize: 13, color: 'var(--yuani-muted)' }}>创意工坊 · 90 分钟</div>
        </div>
      </div>
      {booked ? (
        <div
          className="workshop-confirmed"
          role="status"
          style={{
            display: 'grid',
            justifyItems: 'center',
            gap: 8,
            padding: 18,
            background: 'var(--yuani-success-soft)',
            color: 'var(--yuani-success-text)',
            borderRadius: 10,
          }}
        >
          <CircleCheck size={32} aria-hidden />
          <strong>预约成功</strong>
          <span>
            {date} · {slots[slot]}
          </span>
        </div>
      ) : (
        <>
          <div className="yuani-field">
            <label htmlFor={id}>预约日期</label>
            <DatePicker
              id={id}
              aria-label="预约日期"
              value={date}
              onChange={setDate}
              min={dateAfter(0)}
              max={dateAfter(30)}
              placeholder="选择预约日期"
            />
          </div>
          <div role="group" aria-label="预约场次">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              预约场次
              {date && (
                <Badge tone="success" role="status">
                  <Users size={13} aria-hidden />余 {seats} 席
                </Badge>
              )}
            </div>
            <div className="workshop-times">
              {slots.map((time, i) => (
                <Button
                  key={time}
                  variant="secondary"
                  aria-pressed={slot === i}
                  disabled={!date}
                  onClick={() => setSlot(i)}
                >
                  {time}
                </Button>
              ))}
            </div>
          </div>
        </>
      )}
      <Button variant={booked ? 'secondary' : 'primary'} disabled={!date} onClick={() => book(!booked)}>
        {booked ? '修改预约' : '确认预约'}
      </Button>
    </Card>
  )
}
