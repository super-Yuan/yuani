import { useState } from 'react'
import { AiWelcome, Card, Input, Button } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const recent = [
  { id: 'summary', title: '周会摘要', description: '编辑于 10 分钟前', kind: 'recent' },
  { id: 'roadmap', title: '里程碑规划', description: '编辑于昨天', kind: 'recent' },
  { id: 'archive', title: '归档调研', description: '暂无访问权限', disabled: true, kind: 'recent' },
] as const
export default function WelcomeRecent() {
  const [active, choose] = useState('summary')
  const [drafts, edit] = useState<Record<string, string>>({
    summary: '议题一，交付情况回顾。',
    roadmap: '五月完成内部试用。',
  })
  const [submitted, save] = useState<Record<string, string>>({})
  return (
    <AiWelcome
      title="继续上次的工作"
      description="切换任务后，草稿会在本次会话中保留。"
      items={recent}
      selectedId={active}
      onSelect={choose}
      main={
        <Card style={frame}>
          <strong>{recent.find((t) => t.id === active)?.title}</strong>
          <Input
            mode="textarea"
            aria-label="任务草稿"
            value={drafts[active]}
            onChange={(text) => edit({ ...drafts, [active]: text })}
          />
          <Button
            disabled={!drafts[active]?.trim() || submitted[active] === drafts[active]}
            onClick={() => save({ ...submitted, [active]: drafts[active] })}
          >
            {submitted[active] === drafts[active] ? '已保存到本次会话' : '保存草稿'}
          </Button>
        </Card>
      }
    />
  )
}
