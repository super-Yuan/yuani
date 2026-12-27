import { useState } from 'react'
import { TrainFront } from 'lucide-react'
import { Badge, Button, Card, Slider } from '../../lib/Primitives.tsx'

const trains = [1, 3, 6, 9, 7, 10, 11, 7, 6, 4, 3, 5, 2, 3, 2, 1, 1]
const fares = trains.map((count, index) => ({ count, price: 100 + index * 50 }))
const budgets = [
  { label: '全部票价', min: 100, max: 900 },
  { label: '300 元内', min: 100, max: 300 },
  { label: '中等预算', min: 300, max: 600 },
]

export default function FareRangeSlider() {
  const [range, choose] = useState<[number, number]>([200, 600])
  const [low, high] = range
  const matches = (price: number) => price >= low && price <= high
  const total = fares.reduce((n, fare) => n + (matches(fare.price) ? fare.count : 0), 0)
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <TrainFront size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>可选车次</strong>
        <Badge role="status" tone="primary">
          {total} 班
        </Badge>
      </div>
      <div>
        <strong style={{ fontSize: 23, fontVariantNumeric: 'tabular-nums' }}>
          ¥{low} – ¥{high}
        </strong>
        <div aria-hidden style={{ display: 'flex', alignItems: 'end', gap: 3, height: 82 }}>
          {fares.map(({ price, count }) => (
            <span
              key={price}
              style={{
                flex: 1,
                height: count * 6,
                borderRadius: '4px 4px 0 0',
                background: matches(price) ? 'var(--yuani-primary)' : 'var(--yuani-border)',
              }}
            />
          ))}
        </div>
        <Slider
          mode="range"
          min={100}
          max={900}
          step={50}
          value={range}
          onChange={choose}
          aria-label="票价（元）"
          labels={['最低票价（元）', '最高票价（元）']}
        />
        <div
          style={{ ...row, justifyContent: 'space-between', fontSize: 12, color: 'var(--yuani-muted)' }}
        >
          <span>¥100</span>
          <span>¥900</span>
        </div>
      </div>
      <div style={row}>
        {budgets.map(({ label, min, max }) => (
          <Button
            key={label}
            style={{ flex: '1 0 auto' }}
            variant={low === min && high === max ? 'primary' : 'secondary'}
            aria-pressed={low === min && high === max}
            onClick={() => choose([min, max])}
          >
            {label}
          </Button>
        ))}
      </div>
    </Card>
  )
}
