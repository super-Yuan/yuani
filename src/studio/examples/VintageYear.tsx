import { useId, useState } from 'react'
import { Leaf } from 'lucide-react'
import { Card, DatePicker, Segmented } from '../../lib/Primitives.tsx'

export default function VintageYear() {
  const id = useId()
  const [vintage, setVintage] = useState('2016')
  const [review, setReview] = useState('2026')
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>茶仓 · 老茶档案</strong>
      <div className="yuani-field">
        <label htmlFor={id}>采收年份</label>
        <DatePicker
          type="year"
          id={id}
          min="1995"
          max="2025"
          value={vintage}
          onChange={setVintage}
          clearable={false}
          shortcuts={[
            { label: '首批入仓', value: '1995' },
            { label: '十周年', value: '2005' },
          ]}
        />
      </div>
      <span>盘点年份</span>
      <Segmented
        block
        aria-label="盘点年份"
        value={review}
        onChange={setReview}
        options={['2026', '2027', '2028']}
      />
      <div
        role="status"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: 18,
          borderRadius: 12,
          background: 'var(--yuani-success-soft)',
          color: 'var(--yuani-success-text)',
        }}
      >
        <Leaf size={20} aria-hidden />
        <span style={{ marginInlineEnd: 'auto' }}>{vintage} 年春茶</span>
        <strong>陈放 {Number(review) - Number(vintage)} 年</strong>
      </div>
    </Card>
  )
}
