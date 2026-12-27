import { useState } from 'react'
import { Card, Confidence } from '../../lib/Primitives.tsx'
const items = [
  { title: '合同日期', id: 'c0', source: '条款提取', score: '94' },
  { title: '附件权限', id: 'c1', source: '权限助手', score: '78' },
  { title: '送达地址', id: 'c2', source: '地址校验', score: '62' },
  { title: '发票抬头', id: 'c3', source: '票据提取', score: '' },
  { title: '逾期条款', id: 'c4', source: '复核助手', score: '85' },
]
export default function ConfidenceQueue() {
  const [id, select] = useState(items[0].id)
  const current = items.find((it) => it.id === id)!
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Confidence items={items} activeId={id} onSelect={select} />
      <div role="status">
        当前任务 · {current.title}　{current.source}
      </div>
    </Card>
  )
}
