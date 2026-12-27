import { useId, useState } from 'react'
import { Card, DatePicker, Segmented } from '../../lib/Primitives.tsx'

export default function BillingMonth() {
  const id = useId()
  const [month, setMonth] = useState('2028-02')
  const [plan, setPlan] = useState('基础版')
  const days = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(-2)), 0)).getUTCDate()
  const rate = plan === '基础版' ? 6 : 12
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>云存储 · 账单核对</strong>
      <div className="yuani-field">
        <label htmlFor={id}>账单月份</label>
        <DatePicker
          type="month"
          id={id}
          min="2027-01"
          max="2028-12"
          value={month}
          onChange={setMonth}
          clearable={false}
          shortcuts={[
            { label: '平年 2 月', value: '2027-02' },
            { label: '闰年 2 月', value: '2028-02' },
          ]}
        />
      </div>
      <Segmented aria-label="存储套餐" block options={['基础版', '专业版']} value={plan} onChange={setPlan} />
      <div
        role="status"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
          padding: 16,
          borderRadius: 10,
          background: 'var(--yuani-canvas)',
        }}
      >
        <span>
          {days} 天 × ¥{rate} / 天
        </span>
        <strong style={{ color: 'var(--yuani-primary)', fontSize: 22 }}>¥{days * rate}</strong>
      </div>
    </Card>
  )
}
