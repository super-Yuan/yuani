import { useState } from 'react'
import { Badge, Button, Card, NumberInput } from '../../lib/Primitives.tsx'
const prices = [380, 680, 880, 1450, 2100, 2800, 3600]
export default function IntervalBudget() {
  const [range, setRange] = useState<[number | null, number | null]>([500, 2400])
  const [low, high] = range
  const matching = prices.filter(
    (price) => (low === null || price >= low) && (high === null || price <= high),
  )
  const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>场地预算 · 元 / 天</strong>
        <Badge tone="primary">{matching.length} 个可选场地</Badge>
      </div>
      <NumberInput
        mode="range"
        format="currency"
        aria-label="日预算"
        name="budget"
        min={0}
        precision={0}
        step={100}
        placeholder="不限"
        value={range}
        onChange={setRange}
      />
      <div style={row}>
        <Button variant="secondary" onClick={() => setRange([null, 1000])}>
          千元以内
        </Button>
        <Button variant="secondary" onClick={() => setRange([1000, 3000])}>
          1,000 至 3,000
        </Button>
        <Button variant="secondary" onClick={() => setRange([null, null])}>
          不限预算
        </Button>
      </div>
      <div role="status" style={{ ...row, fontVariantNumeric: 'tabular-nums' }}>
        {matching.length
          ? matching.map((price) => <Badge key={price}>¥ {price}</Badge>)
          : '暂无符合条件的场地'}
      </div>
    </Card>
  )
}
