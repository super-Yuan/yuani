import { useId, useState } from 'react'
import { Badge, Card, NumberInput, Select } from '../../lib/Primitives.tsx'

export default function CurrencyAmount() {
  const id = useId()
  const [currency, pick] = useState('CNY')
  const [price, edit] = useState<number | null>(1280.5)
  const total = new Intl.NumberFormat('zh-CN', { style: 'currency', currency })
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div className="yuani-field-heading">
        <strong>画册印刷报价</strong>
        <Badge tone="primary">3 批</Badge>
      </div>
      <label className="yuani-field">
        报价币种
        <Select aria-label="报价币种" value={currency} onChange={(e) => pick(e.currentTarget.value)}>
          <option value="CNY">人民币 CNY</option>
          <option value="USD">美元 USD</option>
          <option value="EUR">欧元 EUR</option>
        </Select>
      </label>
      <div className="yuani-field">
        <label htmlFor={id}>每批单价</label>
        <NumberInput
          id={id}
          mode="currency"
          currency={currency}
          min={0}
          step={10}
          value={price}
          onChange={edit}
        />
      </div>
      <div
        className="yuani-field-heading"
        style={{ padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}
      >
        <span>合计</span>
        <strong role="status" style={{ color: 'var(--yuani-primary)', fontSize: 20 }}>
          {price === null ? '待报价' : total.format(price * 3)}
        </strong>
      </div>
    </Card>
  )
}
