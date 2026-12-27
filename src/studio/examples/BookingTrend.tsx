import { useState } from 'react'
import { Card, Button, Statistic, Segmented } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 20,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const footer = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
} as const
export default function BookingTrend() {
  const [slot, choose] = useState('上午')
  const [i, setIndex] = useState(6)
  const series = (slot === '上午' ? [22, 19, 30, 25, 32, 28, 36] : [19, 36, 32, 21, 36, 39, 33]).map(
    (value, day) => ({ label: '周' + '一二三四五六日'[day], value }),
  )
  return (
    <Card style={stack}>
      <strong>瑜伽教室 · 本周预约</strong>
      <Segmented
        block
        options={['上午', '下午'].map((value) => ({ value, label: value }))}
        value={slot}
        onChange={choose}
      />
      <Statistic
        mode="trend"
        title="已预约人数"
        series={series}
        selectedIndex={i}
        onPointSelect={setIndex}
        suffix="人"
      />
      <div style={footer}>
        <span>
          {series[i].label} · {slot}还可约 {40 - series[i].value} 位
        </span>
        <Button variant="secondary" onClick={() => setIndex((i + 1) % 7)}>
          查看次日
        </Button>
      </div>
    </Card>
  )
}
