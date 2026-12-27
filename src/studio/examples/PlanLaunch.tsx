import { useState } from 'react'
import { AgentPlan, Card, Button, Badge } from '../../lib/Primitives.tsx'
const initial = [
  {
    id: 'brief',
    title: '归纳用户访谈',
    owner: '调研助手',
    status: '已完成',
    description: '从 24 份访谈中归纳用户最关心的问题。',
  },
  {
    id: 'outline',
    title: '生成产品说明大纲',
    owner: '写作助手',
    status: '进行中',
    description: '按使用场景排列 3 个核心功能，补充常见问题。',
  },
  {
    id: 'check',
    title: '核对功能与版本',
    owner: '校对助手',
    status: '待处理',
    description: '与发版清单逐项比对，标出需要产品经理确认的内容。',
  },
]
export default function PlanLaunch() {
  const [items, update] = useState(initial)
  const [active, select] = useState('outline')
  const [note, setNote] = useState('正在编写产品说明')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Badge tone="primary">新品发布</Badge>
        <span role="status">{note}</span>
        <Button
          variant="secondary"
          onClick={() => {
            update(initial)
            select('outline')
            setNote('已重置计划')
          }}
        >
          重置计划
        </Button>
      </div>
      <AgentPlan
        items={items}
        activeId={active}
        onSelect={select}
        onStatusChange={(id, status) => {
          update(items.map((row) => (row.id === id ? { ...row, status } : row)))
          setNote(items.find((row) => row.id === id)?.title + ' · ' + status)
        }}
      />
    </Card>
  )
}
