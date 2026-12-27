import { useId, useState } from 'react'
import { Card, DatePicker, Segmented, type DateRange } from '../../lib/Primitives.tsx'

function monday(code: string) {
  const jan4 = new Date(code.slice(0, 4) + '-01-04T00:00:00Z')
  return +jan4 + ((Number(code.slice(-2)) - 1) * 7 - ((jan4.getUTCDay() + 6) % 7)) * 86400000
}

export default function CourseWeeks() {
  const id = useId()
  const [range, setRange] = useState<DateRange | null>(['2026-W51', '2027-W02'])
  const [frequency, setFrequency] = useState('每周 2 次')
  const weeks = range ? (monday(range[1]) - monday(range[0])) / 604800000 + 1 : 0
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>陶艺冬季班</strong>
      <div className="yuani-field">
        <label htmlFor={id}>上课周次</label>
        <DatePicker
          type="weekrange"
          id={id}
          value={range}
          onChange={setRange}
          min="2026-W45"
          max="2027-W10"
          shortcuts={[
            { label: '跨年班', value: ['2026-W51', '2027-W02'] },
            { label: '寒假班', value: ['2027-W03', '2027-W06'] },
          ]}
        />
      </div>
      <Segmented
        block
        aria-label="上课频率"
        value={frequency}
        onChange={setFrequency}
        options={['每周 1 次', '每周 2 次', '每周 3 次']}
      />
      <div
        role="status"
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          padding: 16,
          background: 'var(--yuani-canvas)',
          borderRadius: 10,
        }}
      >
        {range ? (
          <>
            <span>含首尾共 {weeks} 周</span>
            <strong style={{ color: 'var(--yuani-primary)', fontSize: 19 }}>
              {weeks * Number(frequency.split(' ')[1])} 次课
            </strong>
          </>
        ) : (
          '选择开始周和结束周'
        )}
      </div>
    </Card>
  )
}
