import { useState } from 'react'
import { Mail, CheckCheck, RotateCcw } from 'lucide-react'
import { Avatar, Button, Card, Badge } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const messages = [
  ['许澄', '回复了你的评审意见', 3],
  ['林雨', '分享了两份文档', 2],
  ['顾宁', '邀请你加入新项目', 1],
] as const
export default function MessageBadge() {
  const [read, set] = useState<string[]>([])
  const total = messages.reduce((n, [name, , count]) => n + (read.includes(name) ? 0 : count), 0)
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <Mail size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>未读会话</strong>
        <Badge
          mode="count"
          count={total}
          showZero
          aria-label={total + ' 条未读'}
          tone={total ? 'primary' : 'neutral'}
        />
      </div>
      {messages.map(([name, body, count], i) => (
        <div style={{ ...row, gap: 20, flexWrap: 'nowrap' }} key={name}>
          <Badge
            mode="count"
            count={read.includes(name) ? 0 : count}
            aria-label={name + ' 有 ' + count + ' 条未读'}
          >
            <Avatar name={name} size={38} tone={(['primary', 'success', 'warning'] as const)[i]} />
          </Badge>
          <div style={{ flex: 1 }}>
            <strong>{name}</strong>
            <div style={{ fontSize: 12, marginTop: 4, color: 'var(--yuani-muted)' }}>{body}</div>
          </div>
          <Button
            variant="secondary"
            disabled={read.includes(name)}
            aria-label={'标为已读 ' + name}
            onClick={() => set([...read, name])}
            style={{ paddingInline: 10 }}
          >
            <CheckCheck size={16} aria-hidden />
          </Button>
        </div>
      ))}
      <Button
        variant={total ? 'primary' : 'secondary'}
        onClick={() => set(total ? messages.map(([n]) => n) : [])}
      >
        {total ? (
          '全部已读'
        ) : (
          <>
            <RotateCcw size={15} aria-hidden />
            恢复未读
          </>
        )}
      </Button>
    </Card>
  )
}
