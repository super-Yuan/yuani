import { useState } from 'react'
import { AiWelcome, Card, Badge, Button } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const tasks = [
  {
    id: 'gather',
    title: '整理资料',
    description: '按主题梳理调研记录',
    result: '按使用频率、操作反馈和异常情况整理了 3 类访谈要点。',
  },
  {
    id: 'check',
    title: '核对差异',
    description: '检查两次调研的变化',
    result: '与上次调研相比，首次使用时的疑问减少，批量操作的需求增加。',
  },
  {
    id: 'write',
    title: '生成简报',
    description: '形成下一轮优化方向',
    result: '优先改善批量操作的确认反馈，下一轮复查首屏引导。',
  },
]
export default function WelcomeTasks() {
  const [active, select] = useState('gather')
  const [saved, keep] = useState<string[]>([])
  const current = tasks.find((t) => t.id === active)!
  return (
    <AiWelcome
      title="从调研记录开始"
      context="产品体验 · 12 份访谈"
      items={tasks}
      selectedId={active}
      onSelect={select}
      main={
        <Card style={frame}>
          <div style={row}>
            <strong>{current.title}</strong>
            <Badge tone="primary">示例结果</Badge>
          </div>
          <div>{current.result}</div>
          <Button disabled={saved.includes(active)} onClick={() => keep([...saved, active])}>
            {saved.includes(active) ? '已收藏' : '收藏结果'}
          </Button>
        </Card>
      }
      footer={<small>本次已收藏 {saved.length} 份结果</small>}
    />
  )
}
