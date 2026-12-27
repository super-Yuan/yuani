import { useState } from 'react'
import { Card, RegressionCompare, Button } from '../../lib/Primitives.tsx'
const data = [
  { id: 'QA-1', title: '借阅时限', category: '问答', baseline: '92', score: '76' },
  { id: 'QA-2', title: '归档要求', category: '检索', baseline: '84', score: '91' },
  { id: 'QA-3', title: '访客权限', category: '归类', baseline: '0', score: '0' },
  { id: 'QA-4', title: '保密等级', category: '问答', baseline: '97', score: '' },
  { id: 'QA-5', title: '借阅时限', category: '检索', baseline: '83', score: '80' },
]
export default function RegressionTolerance() {
  const [tolerance, set] = useState(3)
  const [empty, clear] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <RegressionCompare items={empty ? [] : data} tolerance={tolerance} onToleranceChange={set} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => set(0)}>
          严格对比
        </Button>
        <Button variant="secondary" onClick={() => clear(!empty)}>
          {empty ? '恢复样本' : '清空样本'}
        </Button>
      </div>
    </Card>
  )
}
