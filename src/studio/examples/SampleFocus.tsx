import { useState } from 'react'
import { Card, EvalSet, Button } from '../../lib/Primitives.tsx'
const rows = ['访客预约', '开放时段', '场馆路线', '退票说明', '访客预约', '无障碍设施'].map((title, i) => ({
  title,
  id: 'QA-' + (i + 1),
  category: i % 2 ? '服务' : '入馆',
  status: i < 2 ? '已评测' : '待评测',
}))
export default function SampleFocus() {
  const [id, set] = useState('QA-1')
  const [empty, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Button onClick={() => set('QA-6')}>定位末页样本</Button>
      <Button variant="secondary" onClick={() => toggle(!empty)}>
        {empty ? '恢复样本' : '清空样本'}
      </Button>
      <EvalSet items={empty ? [] : rows} activeId={id} onSelect={set} />
    </Card>
  )
}
