import { useState } from 'react'
import { Card, EvalSet } from '../../lib/Primitives.tsx'
const rows = ['访客预约', '开放时段', '场馆路线', '退票说明', '访客预约', '无障碍设施'].map((title, i) => ({
  title,
  id: 'QA-' + (i + 1),
  category: i % 2 ? '服务' : '入馆',
  status: i < 2 ? '已评测' : '待评测',
}))
export default function SampleQueue() {
  const [id, set] = useState('QA-1')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <EvalSet items={rows} activeId={id} onSelect={set} />
      <small>当前样本 · {id}</small>
    </Card>
  )
}
