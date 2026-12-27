import { useState } from 'react'
import { Card, EvalSet, ReferenceAnswer } from '../../lib/Primitives.tsx'
const rows = ['访客预约', '开放时段', '场馆路线', '退票说明', '访客预约', '无障碍设施'].map((title, i) => ({
  title,
  id: 'QA-' + (i + 1),
  category: i % 2 ? '服务' : '入馆',
  status: i < 2 ? '已评测' : '待评测',
}))
export default function SampleReview() {
  const [id, set] = useState('QA-1')
  const row = rows.find((r) => r.id === id) ?? rows[0]
  const i = rows.indexOf(row)
  const refs = ['需预约', '九点开放', '东门入场', '提前退票', '无需预约', '电梯直达']
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <EvalSet items={rows} activeId={id} onSelect={set} />
      <ReferenceAnswer
        recordId={id}
        question={row.title}
        reference={refs[i]}
        answer={i === 1 ? '十点开放' : refs[i]}
      />
    </Card>
  )
}
