import { useState } from 'react'
import { Bubble, Button, Card } from '../../lib/Primitives.tsx'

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
const answers = [
  '把散落的灵感放在一起。\n周六下午，带上你最近拍的一张照片，来参加我们的城市拼贴工作坊。',
  '**周六 14:00 · 城市拼贴工作坊**\n\n一张街角照片，可以拼出多少种城市？带上你的答案，一起动手试试。',
]
export default function ReviewBubble() {
  const [at, view] = useState(0)
  const [votes, update] = useState<('up' | 'down' | null)[]>([null, null])
  return (
    <Card style={frame}>
      <Bubble role="user" content="给工作坊写一句邀请，准备两种语气。" />
      <div style={row}>
        {['亲切', '活泼'].map((label, i) => (
          <Button
            key={label}
            aria-pressed={at === i}
            variant={i === at ? 'primary' : 'secondary'}
            onClick={() => view(i)}
          >
            {label}
          </Button>
        ))}
      </div>
      <Bubble
        name="文案助手"
        format="markdown"
        content={answers[at]}
        feedback={votes[at]}
        onFeedback={(next) => update(votes.map((v, i) => (i === at ? next : v)))}
      />
      <div style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 14 }}>
        <span role="status" style={{ marginRight: 'auto', color: 'var(--yuani-muted)' }}>
          {votes[at] === 'up' ? '已加入候选' : votes[at] === 'down' ? '需要改写' : '请评价这个版本'} · 已评{' '}
          {votes.filter(Boolean).length} / 2
        </span>
        <Button variant="secondary" disabled={!votes.some(Boolean)} onClick={() => update([null, null])}>
          重置评价
        </Button>
      </div>
    </Card>
  )
}
