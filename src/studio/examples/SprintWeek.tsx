import { useId, useState } from 'react'
import { Card, DatePicker } from '../../lib/Primitives.tsx'

const days = ['一', '二', '三', '四', '五', '六', '日']
const tasks = ['定目标', '原型', '联调', '测试', '复盘', '休息', '休息']

export default function SprintWeek() {
  const id = useId()
  const [week, setWeek] = useState('2026-W53')
  // ISO 周历的第一周包含 1 月 4 日。
  const jan4 = new Date(week.slice(0, 4) + '-01-04T00:00:00Z')
  const monday = +jan4 + ((Number(week.slice(-2)) - 1) * 7 - ((jan4.getUTCDay() + 6) % 7)) * 86400000
  const date = (day: number) => new Date(monday + day * 86400000).toISOString().slice(0, 10)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>产品迭代日历</strong>
      <div className="yuani-field">
        <label htmlFor={id}>迭代周</label>
        <DatePicker
          type="week"
          id={id}
          min="2026-W40"
          max="2027-W20"
          clearable={false}
          value={week}
          onChange={setWeek}
          shortcuts={[
            { label: '跨年周', value: '2026-W53' },
            { label: '新年首周', value: '2027-W01' },
          ]}
        />
      </div>
      <strong role="status">
        {date(0)} 至 {date(6)}
      </strong>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
          gap: 3,
          textAlign: 'center',
          fontSize: 12,
        }}
      >
        {days.map((label, i) => (
          <div
            key={label}
            style={{
              display: 'grid',
              gap: 8,
              paddingBlock: 12,
              borderRadius: 8,
              color: i < 5 ? 'var(--yuani-primary)' : 'var(--yuani-muted)',
              background: i < 5 ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
            }}
          >
            <span>{label}</span>
            <strong style={{ fontSize: 16 }}>{date(i).slice(-2)}</strong>
            <span>{tasks[i]}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
