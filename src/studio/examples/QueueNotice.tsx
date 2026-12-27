import { useState } from 'react'
import { Bell, CheckCheck, CalendarDays, MessageCircle, Folder } from 'lucide-react'
import { Badge, Button, Card, Notification } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const updates = [
  { title: '周会时间有变', body: '设计周会改到周四 14:00。', icon: CalendarDays },
  { title: '新增评论', body: '许舟在插画草稿中提到了你。', icon: MessageCircle },
  { title: '文件已归档', body: '本期封面已加入品牌素材库。', icon: Folder },
]
export default function QueueNotice() {
  const [visible, set] = useState<number[]>([])
  const [seen, read] = useState<number[]>([])
  const unread = updates.map((_, i) => i).filter((i) => !seen.includes(i))
  return (
    <Card style={stack}>
      <div style={row}>
        <Bell aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>提醒中心</strong>
        <Badge tone={unread.length ? 'primary' : 'success'} role="status">
          {unread.length ? unread.length + ' 条未读' : '全部已读'}
        </Badge>
      </div>
      {updates.map(({ title, body, icon: Icon }, i) => (
        <div key={i} style={row}>
          <Icon size={16} color="var(--yuani-muted)" aria-hidden />
          <span style={{ marginRight: 'auto' }}>{title}</span>
          {seen.includes(i) ? (
            <CheckCheck size={16} aria-label="已读" color="var(--yuani-success-text)" />
          ) : (
            <Badge tone="info">未读</Badge>
          )}
          <Notification
            open={visible.includes(i)}
            onOpenChange={(v) => {
              if (!v) set((a) => a.filter((k) => k !== i))
            }}
            duration={8500 + i * 1200}
            title={title}
            icon={<Icon size={17} />}
            action={{ label: '标为已读', onClick: () => read((a) => [...a, i]) }}
          >
            {body}
          </Notification>
        </div>
      ))}
      <div style={row}>
        <Button style={{ flex: 1 }} disabled={!unread.length || !!visible.length} onClick={() => set(unread)}>
          展示未读提醒
        </Button>
        <Button
          variant="secondary"
          disabled={!visible.length && !seen.length}
          onClick={() => {
            set([])
            read([])
          }}
        >
          重置
        </Button>
      </div>
    </Card>
  )
}
