import { useState } from 'react'
import { Card, RiskCheck } from '../../lib/Primitives.tsx'
const items = [
  { title: '批量导出', id: 'r0', level: '高', reason: '接收人中含外部成员' },
  { title: '邀请成员', id: 'r1', level: '中', reason: '邀请链接未设置失效日期' },
  { title: '归档任务', id: 'r2', level: '低', reason: '已设置保留期限' },
  { title: '创建共享空间', id: 'r3', level: '', reason: '尚未完成检查' },
  { title: '外部附件', id: 'r4', level: '高', reason: '缺少访问期限' },
]
export default function RiskScope() {
  const [filter, set] = useState('')
  const [selected, select] = useState<string[]>([])
  const queue = items.filter((it) => !filter || selected.includes(it.id))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <RiskCheck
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
