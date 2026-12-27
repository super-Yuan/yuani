import { useState } from 'react'
import { MessagesSquare, CheckCheck } from 'lucide-react'
import { Card, Button, Divider, Badge, Avatar } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const messages = [
  '海报的第一版已经画好啦。',
  '我来核对展览日期。',
  '没问题，记得留出盖章的位置。',
  '入口的指示牌也做好了。',
  '周六见！',
]
export default function ChatDivider() {
  const [read, mark] = useState(1),
    [count, show] = useState(3)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.chat-divider-message{animation:chat-arrive .36s var(--yuani-ease-out)}@keyframes chat-arrive{from{opacity:0;translate:0 6px;scale:.98}}}`}</style>
      <div style={row}>
        <MessagesSquare size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>周末策展组</strong>
        <Badge role="status" tone={count > read ? 'primary' : 'neutral'}>
          {count > read ? count - read + ' 条未读' : '全部已读'}
        </Badge>
      </div>
      <div role="log" style={stack}>
        <Divider>今天 10:30</Divider>
        {messages.slice(0, count).map((text, i) => (
          <div className="chat-divider-message" key={text} style={stack}>
            {i === read && (
              <Divider
                variant="dashed"
                style={{ color: 'var(--yuani-primary)', borderColor: 'var(--yuani-primary)' }}
              >
                以下是新消息
              </Divider>
            )}
            <div
              style={{
                display: 'flex',
                alignItems: 'start',
                gap: 10,
                flexDirection: i === 1 ? 'row-reverse' : 'row',
              }}
            >
              <Avatar size={32} name={['小陶', '我', '小陶', '晓星', '小陶'][i]} />
              <span
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  lineHeight: 1.7,
                  background: i === 1 ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
                }}
              >
                {text}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div style={row}>
        <Button
          variant="secondary"
          onClick={() => {
            if (count === messages.length) {
              show(3)
              mark(1)
            } else show(count + 1)
          }}
        >
          {count === messages.length ? '重置会话' : '模拟新消息'}
        </Button>
        <Button disabled={count === read} style={{ flex: '1 0 auto' }} onClick={() => mark(count)}>
          <CheckCheck aria-hidden size={16} />
          全部已读
        </Button>
      </div>
    </Card>
  )
}
