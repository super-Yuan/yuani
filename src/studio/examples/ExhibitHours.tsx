import { useId, useState } from 'react'
import { Clock3 } from 'lucide-react'
import { Button, Card, DatePicker, type DateRange } from '../../lib/Primitives.tsx'

export default function ExhibitHours() {
  const id = useId()
  const [hours, setHours] = useState<DateRange | null>(['2027-05-01T09:30', '2027-05-01T17:00'])
  const [locked, setLocked] = useState(false)
  const duration = hours ? (Date.parse(hours[1] + 'Z') - Date.parse(hours[0] + 'Z')) / 3600000 : 0
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>光影展 · 开放时段</strong>
      <div className="yuani-field">
        <label htmlFor={id}>开放至闭展</label>
        <DatePicker
          type="datetimerange"
          id={id}
          name={['opens', 'closes']}
          value={hours}
          onChange={setHours}
          minuteStep={30}
          min="2027-05-01T09:00"
          max="2027-05-07T22:00"
          disabled={locked}
          shortcuts={[
            { label: '首日早场', value: ['2027-05-01T09:00', '2027-05-01T12:00'] },
            { label: '通宵特展', value: ['2027-05-02T20:30', '2027-05-03T06:00'] },
            { label: '闭幕夜', value: ['2027-05-07T18:00', '2027-05-07T22:00'] },
          ]}
        />
      </div>
      <div
        role="status"
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          color: 'var(--yuani-primary)',
          padding: 14,
          background: 'var(--yuani-primary-soft)',
          borderRadius: 10,
        }}
      >
        <Clock3 size={18} aria-hidden />
        {hours
          ? duration
            ? (locked ? '已锁定' : '计划开放') + ' · ' + duration + ' 小时'
            : '闭展时间需要晚于开放时间'
          : '请选择展览时段'}
      </div>
      <Button
        disabled={!duration}
        variant={locked ? 'secondary' : 'primary'}
        onClick={() => setLocked(!locked)}
      >
        {locked ? '修改时段' : '锁定排期'}
      </Button>
    </Card>
  )
}
