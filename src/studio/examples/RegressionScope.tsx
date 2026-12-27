import { useState } from 'react'
import { Card, RegressionCompare, matchEvalQuality } from '../../lib/Primitives.tsx'
const data = [
  { id: 'QA-1', title: '借阅时限', category: '问答', baseline: '92', score: '76' },
  { id: 'QA-2', title: '归档要求', category: '检索', baseline: '84', score: '91' },
  { id: 'QA-3', title: '访客权限', category: '归类', baseline: '0', score: '0' },
  { id: 'QA-4', title: '保密等级', category: '问答', baseline: '97', score: '' },
  { id: 'QA-5', title: '借阅时限', category: '检索', baseline: '83', score: '80' },
]
export default function RegressionScope() {
  const [filter, apply] = useState('')
  const queue = data.filter((r) => matchEvalQuality('RegressionCompare', filter, r.score, r.baseline))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <RegressionCompare items={data} filter={filter} onFilter={apply} />
      <div role="status">
        <strong>复测队列 · {queue.length} 条</strong>
        <p>{queue.map((r) => r.id + ' ' + r.title).join('、')}</p>
      </div>
    </Card>
  )
}
