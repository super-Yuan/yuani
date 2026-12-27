import { useState } from 'react'
import { Badge, Card, Sources, Think } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }

const sources = [
  {
    id: 'guide',
    title: '协作手册 · 成员邀请',
    excerpt: '在项目成员列表中选择「邀请成员」，邀请链接由项目管理员发出。',
    answer: '请项目管理员打开成员列表，点击「邀请成员」重新发送链接。',
  },
  {
    id: 'expiry',
    title: '常见问题 · 链接失效',
    excerpt: '邀请链接有效期为七天。管理员重新发送后，旧链接将失效。',
    answer: '请管理员重发邀请，并提醒同事在七天内使用最新链接加入项目。',
  },
]
export default function SearchThink() {
  const [source, select] = useState('expiry')
  const [open, expand] = useState(true)
  const match = sources.find((item) => item.id === source)!
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>如何重新邀请同事？</strong>
        <Badge tone="primary">知识库</Badge>
      </div>
      <Think
        title="检索摘要"
        summary={'已对照两份项目协作资料。当前引用「' + match.title + '」。'}
        elapsed={1.8}
        expanded={open}
        onExpandedChange={expand}
      />
      <div>{match.answer}</div>
      <Sources items={sources} selectedId={source} onSelect={select} />
      <small style={note}>点选来源切换引用。{open ? '摘要会同步更新。' : '展开摘要查看引用位置。'}</small>
    </Card>
  )
}
