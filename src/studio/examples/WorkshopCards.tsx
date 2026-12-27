import { useState } from 'react'
import { Camera, Lamp, Mic, Paintbrush } from 'lucide-react'
import { Badge, Button, Card, Radio } from '../../lib/Primitives.tsx'

const panel = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 540,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
} as const
const sessions = [
  { value: '晨光摄影', icon: <Camera size={18} />, time: '09:00', seats: 1 },
  {
    value: '水彩写生',
    icon: <Paintbrush size={18} />,
    time: '11:00',
    seats: 0,
  },
  { value: '播客录制', icon: <Mic size={18} />, time: '14:00', seats: 3 },
  { value: '灯光实验', icon: <Lamp size={18} />, time: '16:00', seats: 2 },
]
export default function WorkshopCards() {
  const [choice, select] = useState(sessions[0].value)
  const [reservation, book] = useState('')
  const options = sessions.map(({ value, icon, time, seats }) => {
    const left = seats - Number(value === reservation)
    return {
      value,
      icon,
      disabled: seats === 0,
      description:
        time +
        ' · ' +
        (left ? '余 ' + left + ' 位' : '已满') +
        (value === reservation ? ' · 已预约' : ''),
    }
  })
  const booked = reservation === choice
  return (
    <Card style={panel}>
      <div style={row}>
        <strong style={{ fontSize: 16 }}>周六工作坊</strong>
        <Badge>每人限约一场</Badge>
      </div>
      <Radio
        mode="card"
        columns={2}
        options={options}
        value={choice}
        aria-label="选择场次"
        onChange={select}
      />
      <div style={row}>
        <span role="status">{reservation ? '已预约 · ' + reservation : '待预约 · ' + choice}</span>
        <Button variant={booked ? 'secondary' : 'primary'} onClick={() => book(booked ? '' : choice)}>
          {booked ? '取消预约' : reservation ? '改约至' + choice : '确认预约'}
        </Button>
      </div>
    </Card>
  )
}
