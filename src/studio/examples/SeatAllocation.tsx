import { useState } from 'react'
import { Card, Button, Progress, Segmented } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 20,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const footer = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
} as const
export default function SeatAllocation() {
  const [floor, move] = useState('三层')
  const [current, select] = useState('')
  const [extra, add] = useState(false)
  const segments = ['研发', '设计', '品牌'].map((label, i) => ({
    key: label,
    label,
    value: (floor === '三层' ? [18, 12, 6] : [9, 10, 15])[i],
  }))
  return (
    <Card style={stack}>
      <strong>共享会议室 · 预约配额</strong>
      <Segmented
        block
        value={floor}
        onChange={move}
        options={['三层', '四层'].map((value) => ({ value, label: value }))}
      />
      <Progress
        mode="stacked"
        max={extra ? 50 : 40}
        segments={segments}
        selectedKey={current}
        onSegmentSelect={select}
      />
      <div style={footer}>
        <span>
          {current
            ? current + '已约 ' + segments.find((s) => s.key === current)?.value + ' 席'
            : '共 ' + (extra ? 50 : 40) + ' 席'}
        </span>
        <Button variant="secondary" onClick={() => add(!extra)}>
          {extra ? '恢复配额' : '增加 10 席'}
        </Button>
      </div>
    </Card>
  )
}
