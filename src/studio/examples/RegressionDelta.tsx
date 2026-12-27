import { useState } from 'react'
import { Card, RegressionCompare } from '../../lib/Primitives.tsx'
const data = [
  { id: 'QA-1', title: '借阅时限', category: '问答', baseline: '92', score: '76' },
  { id: 'QA-2', title: '归档要求', category: '检索', baseline: '84', score: '91' },
  { id: 'QA-3', title: '访客权限', category: '归类', baseline: '0', score: '0' },
  { id: 'QA-4', title: '保密等级', category: '问答', baseline: '97', score: '' },
  { id: 'QA-5', title: '借阅时限', category: '检索', baseline: '83', score: '80' },
]
export default function RegressionDelta() {
  const [id, select] = useState('QA-1')
  const current = data.find((d) => d.id === id)!
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <RegressionCompare items={data} activeId={id} onSelect={select} />
      <div role="status">
        当前样本 · {id} · {current.title}　基线 {current.baseline} → 当前 {current.score || '未评分'}
      </div>
    </Card>
  )
}
