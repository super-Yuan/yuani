import { useState } from 'react'
import { Card, Button, Statistic } from '../../lib/Primitives.tsx'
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
export default function EnergyTrend() {
  const [saving, change] = useState(true)
  const [hour, setHour] = useState(5)
  const baseline = [121, 163, 182, 145, 217, 196, 144, 78]
  const reduced = [96, 121, 135, 104, 167, 137, 102, 62]
  const series = (saving ? reduced : baseline).map((value, i) => ({ label: 8 + 2 * i + ':00', value }))
  return (
    <Card style={stack}>
      <strong>园区能耗 · {saving ? '调优后' : '原方案'}</strong>
      <Statistic
        mode="trend"
        lowerIsBetter
        series={series}
        selectedIndex={hour}
        onPointSelect={setHour}
        title="每两小时耗电"
        suffix="kWh"
      />
      <div style={footer}>
        <span>
          {series[hour].label} 可节省 {baseline[hour] - reduced[hour]} kWh
        </span>
        <Button variant="secondary" onClick={() => change(!saving)}>
          切换到{saving ? '原方案' : '调优后'}
        </Button>
      </div>
    </Card>
  )
}
