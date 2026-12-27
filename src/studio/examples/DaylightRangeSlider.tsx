import { useState } from 'react'
import { Sunrise, Sunset } from 'lucide-react'
import { Badge, Button, Card, Slider } from '../../lib/Primitives.tsx'

const clock = (hour: number) => String(Math.floor(hour)).padStart(2, '0') + (hour % 1 ? ':30' : ':00')
const times = Array.from({ length: 31 }, (_, i) => 5 + i / 2)

export default function DaylightRangeSlider() {
  const [time, plan] = useState<[number, number]>([6.5, 10])
  const [start, end] = time
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>户外拍摄</strong>
        <Badge tone="warning">{end - start} 小时</Badge>
      </div>
      <div>
        <div style={{ ...row, justifyContent: 'space-between', fontVariantNumeric: 'tabular-nums' }}>
          <strong>{clock(start)} 开拍</strong>
          <strong>{clock(end)} 收工</strong>
        </div>
        <div
          aria-hidden
          style={{ display: 'flex', alignItems: 'end', gap: 2, height: 100, paddingInline: 6 }}
        >
          {times.map((hour) => {
            const light = Math.sin(((hour - 5) / 15) * Math.PI)
            return (
              <span
                key={hour}
                style={{
                  height: 8 + light * 76,
                  flex: 1,
                  borderRadius: 8,
                  background: hour < start || hour > end ? 'var(--yuani-border)' : 'var(--yuani-warning)',
                }}
              />
            )
          })}
        </div>
        <Slider
          mode="range"
          aria-label="拍摄时间"
          labels={['开拍时间（时）', '收工时间（时）']}
          min={5}
          max={20}
          step={0.5}
          value={time}
          onChange={plan}
        />
        <div
          style={{ ...row, justifyContent: 'space-between', fontSize: 12, color: 'var(--yuani-muted)' }}
        >
          <span>05:00</span>
          <span>模拟光照强度</span>
          <span>20:00</span>
        </div>
      </div>
      <div style={row}>
        <Button variant="secondary" style={{ flex: '1 0 auto' }} onClick={() => plan([5.5, 8])}>
          <Sunrise size={16} aria-hidden /> 清晨
        </Button>
        <Button variant="secondary" style={{ flex: '1 0 auto' }} onClick={() => plan([16.5, 19.5])}>
          <Sunset size={16} aria-hidden /> 日落
        </Button>
      </div>
    </Card>
  )
}
