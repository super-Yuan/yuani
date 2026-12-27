import { useId, useState } from 'react'
import { Card, NumberInput } from '../../lib/Primitives.tsx'

export default function PercentRate() {
  const id = useId()
  const [rate, edit] = useState<number | null>(12.5)
  const original = 480
  const discount = (original * (rate ?? 0)) / 100
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div className="yuani-field-heading">
        <strong>年度订阅</strong>
        <span>原价 ¥{original}</span>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>优惠比例</label>
        <NumberInput
          id={id}
          mode="percent"
          precision={1}
          min={0}
          max={100}
          step={0.5}
          value={rate}
          onChange={edit}
        />
      </div>
      <div aria-hidden style={{ background: 'var(--yuani-primary-soft)', height: 8, borderRadius: 8 }}>
        <div
          style={{
            height: '100%',
            borderRadius: 8,
            background: 'var(--yuani-primary)',
            width: (rate ?? 0) + '%',
          }}
        />
      </div>
      <div className="yuani-field-heading" role="status">
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>优惠 ¥{discount.toFixed(2)}</span>
        <strong style={{ color: 'var(--yuani-primary)', fontSize: 18 }}>
          实付 ¥{(original - discount).toFixed(2)}
        </strong>
      </div>
    </Card>
  )
}
