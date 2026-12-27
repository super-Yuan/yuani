import { useId, useState } from 'react'
import { CalendarClock } from 'lucide-react'
import { Badge, Button, Card, TimePicker } from '../../lib/Primitives.tsx'

function minutes(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(-2))
}
function format(n: number) {
  return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
}

export default function OfficeHours() {
  const id = useId()
  const [start, setStart] = useState('10:00')
  const [end, setEnd] = useState('11:30')
  const [confirmed, setConfirmed] = useState(false)
  const duration = minutes(end) - minutes(start)
  const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const

  function changeStart(time: string) {
    setStart(time)
    if (minutes(time) >= minutes(end)) setEnd(format(minutes(time) + 30))
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`@media (prefers-reduced-motion:no-preference) {
        .meeting-slot {transition: width .32s var(--yuani-ease-out), left .32s var(--yuani-ease-out),background-color .24s}
      }`}</style>
      <div style={row}>
        <CalendarClock size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>设计评审会</strong>
        <Badge tone={confirmed ? 'success' : 'primary'}>{confirmed ? '已预约' : duration + ' 分钟'}</Badge>
      </div>
      <div
        style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}
      >
        <div style={{ ...row, justifyContent: 'space-between', fontSize: 13 }}>
          <strong>松间会议室</strong>
          <span role="status">
            {start} – {end}
          </span>
        </div>
        <div
          aria-hidden
          style={{
            position: 'relative',
            height: 20,
            overflow: 'hidden',
            borderRadius: 5,
            background: 'var(--yuani-border)',
          }}
        >
          <span
            className="meeting-slot"
            style={{
              position: 'absolute',
              height: '100%',
              left: ((minutes(start) - 540) / 540) * 100 + '%',
              width: (duration / 540) * 100 + '%',
              background: confirmed ? 'var(--yuani-success)' : 'var(--yuani-primary)',
            }}
          />
          <span
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'repeating-linear-gradient(to right,transparent 0 calc(100% / 18 - 1px),var(--yuani-canvas) calc(100% / 18 - 1px) calc(100% / 18))',
            }}
          />
        </div>
        <div
          aria-hidden
          style={{ ...row, justifyContent: 'space-between', fontSize: 12, color: 'var(--yuani-muted)' }}
        >
          {['09:00', '12:00', '15:00', '18:00'].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,144px),1fr))',
        }}
      >
        <div className="yuani-field">
          <label htmlFor={id + '-start'}>开始时间</label>
          <TimePicker
            id={id + '-start'}
            aria-label="开始时间"
            min="09:00"
            max="17:30"
            value={start}
            onChange={changeStart}
            disabled={confirmed}
            minuteStep={30}
            clearable={false}
          />
        </div>
        <div className="yuani-field">
          <label htmlFor={id + '-end'}>结束时间</label>
          <TimePicker
            id={id + '-end'}
            aria-label="结束时间"
            min={format(minutes(start) + 30)}
            max="18:00"
            value={end}
            onChange={setEnd}
            disabled={confirmed}
            minuteStep={30}
            clearable={false}
          />
        </div>
      </div>
      <Button variant={confirmed ? 'secondary' : 'primary'} onClick={() => setConfirmed(!confirmed)}>
        {confirmed ? '修改时段' : '确认预约'}
      </Button>
    </Card>
  )
}
