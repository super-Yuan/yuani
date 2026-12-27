import { useState } from 'react'
import { AtSign, CheckCheck, FileText, Mail, MailOpen, MessageSquare } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

const messages = [
  { id: 1, title: '陈妍提到了你', detail: '体验周报 · 5 分钟前', icon: AtSign },
  { id: 2, title: '林凯回复了评论', detail: '搜索原型 · 20 分钟前', icon: MessageSquare },
  { id: 3, title: '何宁共享了文档', detail: '研究计划 · 昨天', icon: FileText },
]

export default function InboxCounts() {
  const [unread, setUnread] = useState([1, 2])

  function toggle(id: number) {
    setUnread((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <Card className="inbox-example">
      <style>{`
        .inbox-example { width: 100%; }
        .inbox-example .inbox-row { display: flex; gap: var(--yuani-space-2); align-items: center; }
        .inbox-example button { min-width: 36px; padding: 4px 8px; margin-left: auto;
          font-size: var(--yuani-text-sm); border-color: transparent; color: var(--yuani-primary); }
        .inbox-example ul { list-style: none; margin: 12px 0 -12px; padding: 0; }
        .inbox-example li { border-top: 1px solid var(--yuani-border); padding: 12px 0; }
        .inbox-example li > svg { box-sizing: content-box; flex: none; border-radius: var(--yuani-radius-md);
          padding: 9px; background: var(--yuani-canvas); color: var(--yuani-muted); }
        .inbox-example [data-unread] > svg { background: var(--yuani-primary-soft); color: var(--yuani-primary); }
        .inbox-example small { display: block; color: var(--yuani-muted); font-size: var(--yuani-text-xs); margin-top: 3px; }
        .inbox-example [role="status"] { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        @media (prefers-reduced-motion: no-preference) {
          .inbox-example .yuani-badge { animation: inbox-count var(--yuani-duration-base) var(--yuani-ease-out); }
          .inbox-example li > svg { transition: color var(--yuani-duration-base), background-color var(--yuani-duration-base); }
          @keyframes inbox-count { from { opacity: 0; transform: scale(.75); } }
        }
      `}</style>
      <div className="inbox-row" style={{ flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 'var(--yuani-text-lg)' }}>收件箱</strong>
        <span role="status">{unread.length ? unread.length + ' 条未读消息' : '所有消息已读'}</span>
        {unread.length > 0 && (
          <Badge key={unread.length} tone="primary" aria-hidden>
            {unread.length}
          </Badge>
        )}
        <Button variant="secondary" disabled={!unread.length} onClick={() => setUnread([])}>
          <CheckCheck size={16} aria-hidden />
          全部已读
        </Button>
      </div>
      <ul>
        {messages.map(({ id, title, detail, icon: Icon }) => {
          const isUnread = unread.includes(id)
          const action = isUnread ? '标为已读' : '标为未读'
          return (
            <li className="inbox-row" key={id} data-unread={isUnread || undefined}>
              <Icon size={18} aria-hidden />
              <div>
                {isUnread ? <strong>{title}</strong> : title}
                <small>{detail}</small>
              </div>
              <Button
                variant="secondary"
                title={action}
                aria-label={action + '，' + title}
                onClick={() => toggle(id)}
              >
                {isUnread ? <MailOpen size={17} aria-hidden /> : <Mail size={17} aria-hidden />}
              </Button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
