import { useId, useState } from 'react'
import { X } from 'lucide-react'
import { Button, Card, DatePicker } from '../../lib/Primitives.tsx'

export default function PracticeDates() {
  const id = useId()
  const [dates, setDates] = useState(['2027-03-25', '2027-03-27', '2027-04-03'])
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>弦乐团 · 排练日历</strong>
      <div className="yuani-field">
        <label htmlFor={id}>排练日期</label>
        <DatePicker
          type="dates"
          id={id}
          name="rehearsals"
          value={dates}
          onChange={setDates}
          min="2027-03-20"
          max="2027-04-24"
          shortcuts={[
            { label: '周四晚场', value: ['2027-03-25', '2027-04-01', '2027-04-08'] },
            { label: '周六午场', value: ['2027-03-27', '2027-04-03', '2027-04-10'] },
          ]}
        />
      </div>
      <div
        role="status"
        style={{
          padding: 14,
          background: 'var(--yuani-primary-soft)',
          color: 'var(--yuani-primary)',
          borderRadius: 10,
        }}
      >
        {dates.length
          ? '已安排 ' + dates.length + ' 场，共 ' + dates.length * 1.5 + ' 小时'
          : '选择多个日期，点击确定保存排练安排'}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {dates.map((day) => (
          <Button
            key={day}
            variant="secondary"
            aria-label={'移除 ' + day}
            onClick={() => setDates(dates.filter((item) => item !== day))}
          >
            {day.slice(5)} <X size={14} aria-hidden />
          </Button>
        ))}
      </div>
    </Card>
  )
}
