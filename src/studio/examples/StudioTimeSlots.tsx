import { useState } from 'react'
import { Camera, CalendarCheck } from 'lucide-react'
import { TimePicker, Card, Badge, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

const sessions = [
  { value: '09:00', remaining: 0, group: '上午' },
  { value: '10:30', remaining: 1, group: '上午' },
  { value: '11:30', remaining: 3, group: '上午' },
  { value: '13:30', remaining: 2, group: '下午' },
  { value: '15:00', disabled: true, hint: '设备维护', group: '下午' },
  { value: '16:30', remaining: 1, group: '下午' },
]
export default function StudioTimeSlots() {
  const [time, select] = useState('10:30')
  const [booked, book] = useState(false)
  const slot = sessions.find((item) => item.value === time)
  const left = (slot?.remaining ?? 0) - (booked ? 1 : 0)
  return (
    <Card style={stack}>
      <style>{`@media (prefers-reduced-motion:no-preference){
      .studio-slot{transition:background var(--yuani-duration-base)}
      .studio-slot strong{animation:studio-reserved .32s var(--yuani-ease-out)}
      @keyframes studio-reserved{from{opacity:.1;translate:0 5px}}
    }`}</style>
      <div style={row}>
        <Camera size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>日光摄影棚</strong>
        <Badge tone={booked ? 'success' : 'primary'}>{booked ? '已预约' : '模拟预约'}</Badge>
      </div>
      <div
        className="studio-slot"
        style={{ ...panel, background: booked ? 'var(--yuani-success-soft)' : 'var(--yuani-canvas)' }}
        role="status"
      >
        <span style={note}>周六 · 影棚 02 · 每场 45 分钟</span>
        <strong key={time + booked} style={{ ...row, fontSize: 22 }}>
          {booked && <CalendarCheck aria-hidden size={22} color="var(--yuani-success-text)" />}
          {time || '待选场次'}
        </strong>
        {slot && (
          <span>
            {booked ? '已为你保留 1 位，' : ''}
            {left ? '本场剩余 ' + left + ' 位' : '本场已满'}
          </span>
        )}
      </div>
      {!booked && (
        <TimePicker
          aria-label="拍摄时段"
          mode="slots"
          options={sessions}
          value={time}
          onChange={select}
        />
      )}
      <Button variant={booked ? 'secondary' : 'primary'} disabled={!slot} onClick={() => book(!booked)}>
        {booked ? '取消预约并释放名额' : '预约一个名额'}
      </Button>
    </Card>
  )
}
