import { useState } from 'react'
import { Mail, MailOpen } from 'lucide-react'
import { PageHeader, Button, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  gap: 8,
  background: 'var(--yuani-canvas)',
  padding: 16,
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

const messages = ['李晴邀请你加入「夏季策展」', '新版本已发布', '周报已生成']
export default function InboxPageHeader() {
  const [read, mark] = useState([messages[2]])
  const [entries, change] = useState(messages)
  const [only, filter] = useState(false)
  const unread = entries.filter((x) => !read.includes(x))
  const shown = only ? unread : entries
  return (
    <Card style={stack}>
      <PageHeader
        headingLevel={2}
        title="消息中心"
        status={<Badge tone="primary">{unread.length} 条未读</Badge>}
        extra={
          <Button variant="secondary" onClick={() => filter(!only)}>
            {only ? '查看全部' : '仅看未读'}
          </Button>
        }
        actions={[
          { value: 'read', label: '全部已读', primary: true, disabled: !unread.length },
          {
            value: 'clear',
            danger: true,
            label: '清除已读',
            disabled: unread.length === entries.length,
          },
          { value: 'restore', label: '恢复示例' },
        ]}
        onAction={(v) => {
          if (v === 'read') mark(entries)
          else if (v === 'clear') change(unread)
          else {
            mark([messages[2]])
            change(messages)
            filter(false)
          }
        }}
      />
      <div style={panel} role="status">
        {shown.length === 0 && '没有更多消息'}
        {shown.map((text) => (
          <div style={row} key={text}>
            {read.includes(text) ? (
              <MailOpen size={16} aria-hidden />
            ) : (
              <Mail size={16} color="var(--yuani-primary)" aria-hidden />
            )}
            <span style={{ flex: '1 1 140px' }}>{text}</span>
            {!read.includes(text) && (
              <Button
                variant="secondary"
                aria-label={'标为已读 ' + text}
                onClick={() => mark([...read, text])}
              >
                已读
              </Button>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
