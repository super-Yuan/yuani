import { useState } from 'react'
import { Card, Confidence } from '../../lib/Primitives.tsx'
const items = [
  { title: '合同日期', id: 'c0', source: '条款提取', score: '94' },
  { title: '附件权限', id: 'c1', source: '权限助手', score: '78' },
  { title: '送达地址', id: 'c2', source: '地址校验', score: '62' },
  { title: '发票抬头', id: 'c3', source: '票据提取', score: '' },
  { title: '逾期条款', id: 'c4', source: '复核助手', score: '85' },
]
export default function ConfidenceScope() {
  const [filter, set] = useState('')
  const [selected, select] = useState<string[]>([])
  const queue = items.filter((it) => !filter || selected.includes(it.id))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Confidence
        items={items}
        filter={filter}
        onFilter={(label, ids) => {
          set(label)
          select(ids)
        }}
      />
      <div aria-live="polite">
        <strong>待处理 · {queue.length} 条</strong>
        <p>{queue.map((it) => it.title).join('、')}</p>
      </div>
    </Card>
  )
}
