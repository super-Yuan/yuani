import { useState } from 'react'
import { Card, Button, Progress } from '../../lib/Primitives.tsx'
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
export default function SprintSplit() {
  const [stage, select] = useState('开发中')
  const [data, update] = useState([5, 8, 4, 7])
  const labels = ['待开始', '开发中', '验收中', '已完成']
  const i = labels.indexOf(stage)
  const segments = labels.map((label, j) => ({ key: label, label, value: data[j] }))
  function next() {
    if (i === 3) {
      update([5, 8, 4, 7])
      select('待开始')
      return
    }
    if (i < 0 || !data[i]) return
    update(data.map((n, j) => (j === i ? n - 1 : j === i + 1 ? n + 1 : n)))
  }
  return (
    <Card style={stack}>
      <strong>产品迭代 · 第 12 周</strong>
      <Progress mode="stacked" segments={segments} selectedKey={stage} onSegmentSelect={select} />
      <div style={footer}>
        <span>{stage ? stage + ' · ' + data[i] + ' 项' : '选择任务阶段'}</span>
        <Button variant="secondary" disabled={i < 0 || (!data[i] && i < 3)} onClick={next}>
          {i === 3 ? '重置迭代' : '推进一项'}
        </Button>
      </div>
    </Card>
  )
}
