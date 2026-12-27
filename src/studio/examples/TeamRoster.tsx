import { useState } from 'react'
import { AgentPlan, AgentTeam, Card } from '../../lib/Primitives.tsx'
const initial = [
  { id: 'a', name: '检索助手', task: '查找保修条款', status: '已完成' },
  { id: 'b', name: '客服助手', task: '草拟保修说明', status: '进行中' },
  { id: 'c', name: '客服助手', task: '补充寄回指南', status: '待处理' },
]
export default function TeamRoster() {
  const [items, update] = useState(initial)
  const [active, select] = useState('b')
  const [owner, filter] = useState('')
  const tasks = items
    .filter((row) => !owner || row.name === owner)
    .map((row) => ({ id: row.id, title: row.task, owner: row.name, status: row.status }))
  return (
    <Card
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,310px),1fr))',
        gap: 16,
        alignItems: 'start',
      }}
    >
      <AgentTeam
        items={items}
        activeId={active}
        onSelect={select}
        filter={owner}
        onFilter={(name) => {
          filter(name)
          if (name) select(items.find((row) => row.name === name)!.id)
        }}
      />
      <AgentPlan
        aria-label="当前分工"
        items={tasks}
        activeId={active}
        onSelect={select}
        onStatusChange={(id, status) =>
          update(items.map((row) => (row.id === id ? { ...row, status } : row)))
        }
      />
    </Card>
  )
}
