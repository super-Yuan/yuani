import { useState } from 'react'
import { Badge, Button, Card, NumberInput } from '../../lib/Primitives.tsx'
export default function LabScientific() {
  const [value, setValue] = useState<number | null>(1.25e-5)
  const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>传感器灵敏度</strong>
        <Badge tone="primary">科学计数法</Badge>
      </div>
      <NumberInput
        mode="scientific"
        aria-label="灵敏度"
        step={1e-6}
        min={0}
        precision={3}
        value={value}
        onChange={setValue}
        suffix="V"
        placeholder="例如 1.25e-5"
      />
      <div style={row}>
        <Button variant="secondary" onClick={() => setValue(5.7e-8)}>
          5.7e-8
        </Button>
        <Button variant="secondary" onClick={() => setValue(1.25e-5)}>
          1.25e-5
        </Button>
        <Button variant="secondary" onClick={() => setValue(2.8e2)}>
          2.8e+2
        </Button>
      </div>
      <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)', overflowWrap: 'anywhere' }}>
        原始值 ·{' '}
        {value === null
          ? '未填写'
          : value.toLocaleString('zh-CN', { maximumSignificantDigits: 16 }) + ' V'}
      </span>
    </Card>
  )
}
