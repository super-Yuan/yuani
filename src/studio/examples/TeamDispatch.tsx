import { useState } from 'react'
import { AgentTeam, Badge, Card } from '../../lib/Primitives.tsx'
const rows = [
  { id: 'DOC-46', name: '调研助手', task: '汇总产品评价', status: '已完成' },
  { id: 'DOC-47', name: '文案助手', task: '撰写使用指南', status: '进行中' },
  { id: 'DOC-48', name: '调研助手', task: '核对引用来源', status: '进行中' },
  { id: 'DOC-49', name: '文案助手', task: '编写常见问题', status: '待处理' },
]
export default function TeamDispatch() {
  const [owner, filter] = useState('')
  const [active, select] = useState('DOC-47')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Badge tone="primary">{owner || '研发文档组'}</Badge>
        <span aria-live="polite">当前文档 {active}</span>
      </div>
      <AgentTeam
        items={rows}
        activeId={active}
        onSelect={select}
        filter={owner}
        onFilter={(name) => {
          filter(name)
          if (name) select(rows.find((row) => row.name === name)!.id)
        }}
      />
    </Card>
  )
}
