import { useState } from 'react'
import { Check, Mail, MailPlus, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Empty } from '../../lib/Primitives.tsx'

const messages = ['小满邀请你参加设计评审', '阿南分享了周会纪要']

export default function InboxEmpty() {
  const [unread, show] = useState<string[]>([])
  const [previous, remember] = useState<string[]>([])
  function read(next: string[]) {
    remember(unread)
    show(next)
  }
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .inbox-empty-row{animation:inbox-row-in var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
    @keyframes inbox-empty-row-in{from{opacity:0;translate:-8px 0}}
   }
  `}</style>
      <div style={row}>
        <Mail size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>收件箱</strong>
        <Badge tone={unread.length ? 'primary' : 'neutral'} role="status">
          {unread.length} 条未读
        </Badge>
      </div>
      {!unread.length ? (
        <Empty
          variant="inbox"
          title="没有未读消息"
          description={previous.length ? '所有消息都已标为已读。' : '有新的邀请或分享时，会显示在这里。'}
          action={
            previous.length ? (
              <Button
                variant="secondary"
                onClick={() => {
                  show(previous)
                  remember([])
                }}
              >
                <Undo2 size={16} aria-hidden />
                撤销已读
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => show(messages)}>
                <MailPlus size={16} aria-hidden />
                模拟来信
              </Button>
            )
          }
        />
      ) : (
        <>
          {unread.map((title, i) => (
            <div
              key={title}
              className="inbox-empty-row"
              style={{
                ...row,
                animationDelay: i * 55 + 'ms',
                background: 'var(--yuani-canvas)',
                borderRadius: 10,
                padding: 12,
              }}
            >
              <span
                aria-hidden
                style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--yuani-primary)' }}
              />
              <span style={{ flex: 1 }}>{title}</span>
              <Button
                variant="secondary"
                style={{ padding: 8 }}
                aria-label={'标为已读，' + title}
                onClick={() => read(unread.filter((t) => t !== title))}
              >
                <Check size={16} aria-hidden />
              </Button>
            </div>
          ))}
          <Button onClick={() => read([])}>全部已读</Button>
        </>
      )}
    </Card>
  )
}
