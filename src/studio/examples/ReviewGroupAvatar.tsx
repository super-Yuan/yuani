import { useState } from 'react'
import { MessageSquareText } from 'lucide-react'
import { Avatar, Badge, Button, Card } from '../../lib/Primitives.tsx'

const reviewers = ['余敏', '叶青', '徐悦', '齐墨', '林可', '陈语', '江予'].map((name, i) => ({
  key: name,
  name,
  tone: (['success', 'primary', 'info', 'warning'] as const)[i % 4],
}))
const rounds = [
  { label: '初稿', topic: '核对主视觉与配色', members: reviewers.slice(0, 5) },
  { label: '定稿', topic: '检查文字与印刷尺寸', members: reviewers.slice(3) },
]

export default function ReviewGroupAvatar() {
  const [round, select] = useState(rounds[0])
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <MessageSquareText size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>海报评审</strong>
        <Badge tone="primary">{round.members.length} 位评审</Badge>
      </div>
      <div
        style={{
          display: 'grid',
          gap: 14,
          padding: 16,
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        <strong>{round.topic}</strong>
        <Avatar
          key={round.label}
          mode="group"
          aria-label={round.label + '评审'}
          items={round.members}
          maxCount={3}
          size={42}
        />
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          负责人 · {round.members[0].name}
        </span>
      </div>
      <div style={row}>
        {rounds.map((item) => (
          <Button
            key={item.label}
            style={{ flex: '1 0 auto' }}
            variant={round === item ? 'primary' : 'secondary'}
            aria-pressed={round === item}
            onClick={() => select(item)}
          >
            {item.label}评审
          </Button>
        ))}
      </div>
    </Card>
  )
}
