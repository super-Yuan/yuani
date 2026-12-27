import { useId, useState } from 'react'
import { Card, DatePicker } from '../../lib/Primitives.tsx'

const stages = ['准备物料', '邀请试用', '正式发布']
export default function LaunchQuarter() {
  const id = useId()
  const [quarter, setQuarter] = useState('2027-Q2')
  const release = Number(quarter.slice(-1)) * 3
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>新品发布计划</strong>
      <div className="yuani-field">
        <label htmlFor={id}>发布季度</label>
        <DatePicker
          type="quarter"
          id={id}
          min="2027-Q2"
          max="2029-Q1"
          value={quarter}
          onChange={setQuarter}
          shortcuts={[
            { label: '春夏系列', value: '2027-Q2' },
            { label: '秋冬系列', value: '2027-Q4' },
          ]}
        />
      </div>
      <div role="status" style={{ display: 'grid', gap: 8 }}>
        {quarter
          ? stages.map((stage, i) => (
              <div
                key={stage}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: 12,
                  borderRadius: 8,
                  background: i === 2 ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
                }}
              >
                <span>
                  {quarter.slice(0, 4)} 年 {release - 2 + i} 月
                </span>
                <strong>{stage}</strong>
              </div>
            ))
          : '选择季度后生成三个月的计划'}
      </div>
    </Card>
  )
}
