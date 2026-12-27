import { useState } from 'react'
import { Badge, Bubble, Button, Card, Sources } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  width: '100%',
  maxWidth: 500,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  fontSize: 'var(--yuani-text-sm)',
} as const
const revisions = [
  {
    id: 'apr',
    title: '4 月版 · 开放日手册',
    excerpt: '入场时段改为 10:00 至 16:30，增加南门入口。',
    answer: '请在 10:00 至 16:30 之间从北门或南门入场。',
  },
  {
    id: 'mar',
    title: '3 月版 · 开放日手册',
    excerpt: '开放时间为 09:30 至 16:00，南门整修，访客走北门。',
    answer: '请在 09:30 至 16:00 之间从北门入场。',
  },
]
export default function CompareSources() {
  const [selected, choose] = useState('mar')
  const [applied, applyEdition] = useState('mar')
  const answer = revisions.find((item) => item.id === applied) ?? revisions[0]
  return (
    <Card style={frame}>
      <Bubble role="user" content="开放日什么时候可以入场？" />
      <Bubble name="场馆助手" content={answer.answer} />
      <div style={row}>
        <Badge tone={applied === 'apr' ? 'success' : 'warning'}>
          {applied === 'apr' ? '最新版本' : '历史版本'}
        </Badge>
        <span style={{ color: 'var(--yuani-muted)' }} role="status">
          依据 {answer.title}
        </span>
      </div>
      <Sources items={revisions} title="选择参考版本" selectedId={selected} onSelect={choose} />
      <Button disabled={selected === applied} onClick={() => applyEdition(selected)}>
        {selected === applied ? '已使用选中版本' : '根据选中版本更新答复'}
      </Button>
    </Card>
  )
}
