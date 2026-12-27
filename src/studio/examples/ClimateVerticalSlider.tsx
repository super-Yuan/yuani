import { useState } from 'react'
import { Sprout } from 'lucide-react'
import { Badge, Button, Card, Slider } from '../../lib/Primitives.tsx'

const readings = [
  { name: '苗床', temperature: 16 },
  { name: '花架', temperature: 24 },
  { name: '天窗', temperature: 32 },
]

export default function ClimateVerticalSlider() {
  const [range, adjust] = useState<[number, number]>([18, 26])
  const [spot, select] = useState(readings[1])
  const cold = spot.temperature < range[0]
  const hot = spot.temperature > range[1]
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <Sprout size={19} color="var(--yuani-success)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>温室控温</strong>
        <Badge tone={cold || hot ? 'warning' : 'success'}>{cold ? '偏低' : hot ? '偏高' : '适宜'}</Badge>
      </div>
      <div style={{ ...row, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <Slider
          mode="range"
          vertical
          aria-label="适宜温度（摄氏度）"
          min={10}
          max={40}
          value={range}
          onChange={adjust}
        />
        <div
          style={{
            ...muted,
            display: 'grid',
            height: 160,
            alignContent: 'space-between',
            marginRight: 10,
          }}
        >
          <span>40°</span>
          <span>25°</span>
          <span>10°</span>
        </div>
        <div style={{ display: 'grid', gap: 8, flex: 1 }}>
          <span style={muted}>
            目标 {range[0]} – {range[1]}°C
          </span>
          <strong style={{ fontSize: 24 }}>{spot.temperature}°C</strong>
          <span role="status">
            {spot.name} · {cold ? '开启加热' : hot ? '开启通风' : '保持当前温度'}
          </span>
        </div>
      </div>
      <div style={row}>
        {readings.map((item) => (
          <Button
            key={item.name}
            style={{ flex: '1 0 auto' }}
            variant={item === spot ? 'primary' : 'secondary'}
            aria-pressed={item === spot}
            onClick={() => select(item)}
          >
            {item.name}
          </Button>
        ))}
      </div>
    </Card>
  )
}
