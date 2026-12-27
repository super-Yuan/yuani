import { useId, useState } from 'react'
import { Card, DatePicker, type DateRange } from '../../lib/Primitives.tsx'

const index = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(-2))
const rent = 2400

export default function LeaseMonths() {
  const id = useId()
  const [term, setTerm] = useState<DateRange | null>(['2027-10', '2028-03'])
  const months = term ? index(term[1]) - index(term[0]) + 1 : 0
  const discount = months >= 12 ? 0.1 : 0
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>工作室租金试算</strong>
      <div className="yuani-field">
        <label htmlFor={id}>租期</label>
        <DatePicker
          type="monthrange"
          id={id}
          min="2027-07"
          max="2029-12"
          name={['startMonth', 'endMonth']}
          value={term}
          onChange={setTerm}
          shortcuts={[
            { label: '半年', value: ['2027-10', '2028-03'] },
            { label: '一年', value: ['2027-10', '2028-09'] },
            { label: '两年', value: ['2027-10', '2029-09'] },
          ]}
        />
      </div>
      <div
        role="status"
        style={{ display: 'grid', gap: 8, padding: 16, borderRadius: 10, background: 'var(--yuani-canvas)' }}
      >
        <span>月租 ¥{rent.toLocaleString('zh-CN')} · 满 12 个月享九折</span>
        {term ? (
          <>
            <span>
              {months} 个月，减免 ¥{(months * rent * discount).toLocaleString('zh-CN')}
            </span>
            <strong style={{ fontSize: 22, color: 'var(--yuani-primary)' }}>
              ¥{(months * rent * (1 - discount)).toLocaleString('zh-CN')}
            </strong>
          </>
        ) : (
          <span>选择租期后计算总额</span>
        )}
      </div>
    </Card>
  )
}
