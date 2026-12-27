import { useState } from 'react'
import { Card, Statistic, Button, Segmented } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  padding: 22,
  width: '100%',
  maxWidth: 472,
  margin: 'auto',
}
const foot = {
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
  lineHeight: 1.8,
}
export default function ReviewDistribution() {
  const [range, change] = useState('1-5')
  const [empty, set] = useState(false)
  const values = [1, 0, 3, 4.5, 5, 6, 10, 12]
  return (
    <Card style={frame}>
      <strong>问卷回收 · 数据校对</strong>
      <Segmented
        block
        options={['1-5', '0-10'].map((value) => ({
          value,
          label: value + ' 分',
        }))}
        value={range}
        onChange={change}
      />
      <div style={foot}>原始分数　{empty ? '尚未收集' : values.join(' · ')}</div>
      <Statistic
        mode="distribution"
        scale={range === '1-5' ? '1-5' : '0-10'}
        title="有效样本均分"
        scores={empty ? [] : values}
        readOnly
      />
      <Button variant="secondary" onClick={() => set(!empty)}>
        {empty ? '恢复样本' : '清空样本'}
      </Button>
    </Card>
  )
}
