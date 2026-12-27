import { useId, useState } from 'react'
import { Card, DatePicker, type DateRange } from '../../lib/Primitives.tsx'

const members = [210, 315, 288, 364, 425, 452, 384, 519].map((count, i) => ({
  quarter: 2026 + Math.floor(i / 4) + '-Q' + ((i % 4) + 1),
  count,
}))
export default function GrowthQuarters() {
  const id = useId()
  const [range, setRange] = useState<DateRange | null>(['2026-Q3', '2027-Q2'])
  const rows = members.filter(({ quarter }) => !range || (quarter >= range[0] && quarter <= range[1]))
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>书店会员增长</strong>
      <div className="yuani-field">
        <label htmlFor={id}>统计季度</label>
        <DatePicker
          type="quarterrange"
          id={id}
          value={range}
          onChange={setRange}
          min="2026-Q1"
          max="2027-Q4"
          placeholder="全部季度"
          shortcuts={[
            { label: '2026 全年', value: ['2026-Q1', '2026-Q4'] },
            { label: '2027 全年', value: ['2027-Q1', '2027-Q4'] },
          ]}
        />
      </div>
      <strong role="status">
        {rows.length} 个季度 · 新增 {total.toLocaleString('zh-CN')} 人
      </strong>
      {rows.map(({ quarter, count }) => (
        <div
          key={quarter}
          style={{
            display: 'grid',
            gap: 12,
            alignItems: 'center',
            gridTemplateColumns: 'auto minmax(0,1fr) auto',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>{quarter}</span>
          <span aria-hidden style={{ background: 'var(--yuani-canvas)', borderRadius: 6 }}>
            <span
              style={{
                display: 'block',
                height: 12,
                borderRadius: 6,
                width: (count / 600) * 100 + '%',
                background: 'var(--yuani-primary)',
              }}
            />
          </span>
          <strong>{count}</strong>
        </div>
      ))}
    </Card>
  )
}
