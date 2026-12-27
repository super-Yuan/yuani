import { useState } from 'react'
import { Card, QualityGate, Button, matchEvalQuality } from '../../lib/Primitives.tsx'
const data = [
  { id: 'QA-1', title: '借阅时限', category: '问答', baseline: '92', score: '76' },
  { id: 'QA-2', title: '归档要求', category: '检索', baseline: '84', score: '91' },
  { id: 'QA-3', title: '访客权限', category: '归类', baseline: '0', score: '0' },
  { id: 'QA-4', title: '保密等级', category: '问答', baseline: '97', score: '' },
  { id: 'QA-5', title: '借阅时限', category: '检索', baseline: '83', score: '80' },
]
export default function GateScope() {
  const [items, replace] = useState(data)
  const [filter, apply] = useState('')
  const queue = items.filter((row) => matchEvalQuality('QualityGate', filter, row.score, row.baseline))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <QualityGate items={items} filter={filter} onFilter={apply} />
      <div role="status">
        <strong>整改清单 · {queue.length} 条</strong>
        <p>{queue.map((r) => r.id + ' ' + r.title).join('、')}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button
          disabled={items[0].score === '94'}
          onClick={() => replace(items.map((r) => (r.id === 'QA-1' ? { ...r, score: '94' } : r)))}
        >
          复评 QA-1 为 94 分
        </Button>
        <Button variant="secondary" onClick={() => replace(data)}>
          恢复样本
        </Button>
      </div>
    </Card>
  )
}
