import { useState } from 'react'
import { Card, DatePicker, Segmented, Progress } from '../../lib/Primitives.tsx'

const deliveries = [16, 22, 28, 21, 29, 35, 39, 42, 33, 41, 43, 50]
const names = ['按月', '按季度', '按年']
export default function PeriodReports() {
  const [unit, switchUnit] = useState('按月')
  const [month, choose] = useState(5)
  const type = unit === '按年' ? 'year' : unit === '按季度' ? 'quarter' : 'month'
  const size = type === 'year' ? 12 : type === 'quarter' ? 3 : 1
  const first = Math.floor(month / size) * size
  const value =
    type === 'year'
      ? '2027'
      : type === 'quarter'
        ? '2027-Q' + (1 + first / 3)
        : '2027-' + String(month + 1).padStart(2, '0')
  const total = deliveries.slice(first, first + size).reduce((sum, n) => sum + n, 0)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong style={{ fontSize: 16 }}>交付报告</strong>
      <Segmented aria-label="统计周期" block options={names} value={unit} onChange={switchUnit} />
      <DatePicker
        aria-label="报告周期"
        type={type}
        value={value}
        clearable={false}
        min={type === 'year' ? '2027' : type === 'quarter' ? '2027-Q1' : '2027-01'}
        max={type === 'year' ? '2027' : type === 'quarter' ? '2027-Q4' : '2027-12'}
        onChange={(next) => {
          if (type === 'month') choose(Number(next.slice(5)) - 1)
          if (type === 'quarter') choose((Number(next.slice(6)) - 1) * 3 + (month % 3))
        }}
      />
      <div
        role="status"
        style={{ display: 'grid', gap: 12, background: 'var(--yuani-canvas)', padding: 16, borderRadius: 12 }}
      >
        <span>
          {value} · 已交付 <strong>{total}</strong> 件
        </span>
        <Progress aria-label="交付目标" value={total} max={50 * size} />
        <small>每月目标 50 件，本期还差 {50 * size - total} 件。</small>
      </div>
    </Card>
  )
}
