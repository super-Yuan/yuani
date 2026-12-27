import { useState } from 'react'
import { Scale } from 'lucide-react'
import { Badge, Button, Card, NumberInput } from '../../lib/Primitives.tsx'
const weights = [
  { value: 'g', label: '克', scale: 1 },
  { value: 'kg', label: '千克', scale: 1000 },
]
export default function MeasureUnits() {
  const [grams, setGrams] = useState<number | null>(1250)
  const [unit, setUnit] = useState('kg')
  const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <Scale size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>包裹净重</strong>
        <Badge tone="primary">按克入库</Badge>
      </div>
      <NumberInput
        mode="unit"
        aria-label="净重"
        name="weight"
        units={weights}
        value={grams}
        unit={unit}
        min={0}
        max={50000}
        precision={unit === 'kg' ? 3 : 0}
        step={unit === 'kg' ? 0.05 : 50}
        onUnitChange={setUnit}
        onChange={setGrams}
      />
      <div style={row}>
        <span style={{ marginRight: 'auto', fontVariantNumeric: 'tabular-nums' }} role="status">
          入库值 · {grams === null ? '未填写' : grams + ' g'}
        </span>
        <Button variant="secondary" onClick={() => setGrams(1250)}>
          恢复初始重量
        </Button>
      </div>
    </Card>
  )
}
