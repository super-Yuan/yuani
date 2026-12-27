import { useState } from 'react'
import { Eye, EyeOff, ArrowRightLeft } from 'lucide-react'
import { Card, Avatar, Badge, Button, Descriptions } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const members = [
  {
    name: '许澄',
    team: '编辑组',
    role: '责任编辑',
    email: 'cheng@example.com',
    phone: '138 0000 1024',
    zone: '上海 · UTC+8',
    tone: 'primary',
  },
  {
    name: '顾言',
    team: '插画组',
    role: '视觉设计师',
    email: 'yan@example.com',
    phone: '136 0000 2216',
    zone: '杭州 · UTC+8',
    tone: 'success',
  },
] as const
export default function MemberDescriptions() {
  const [index, select] = useState(0)
  const [shown, reveal] = useState(false)
  const member = members[index]
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <Avatar name={member.name} size={48} tone={member.tone} status="online" />
        <div style={{ marginRight: 'auto', display: 'grid', gap: 4 }}>
          <strong style={{ fontSize: 17 }}>{member.name}</strong>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{member.role}</span>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            reveal(false)
            select(1 - index)
          }}
        >
          <ArrowRightLeft size={15} aria-hidden />
          换一位
        </Button>
      </div>
      <Descriptions
        key={index}
        columns={1}
        aria-label="成员资料"
        items={[
          { label: '所在团队', value: <Badge tone={member.tone}>{member.team}</Badge> },
          { label: '常驻地', value: member.zone },
          { label: '联系邮箱', value: shown ? member.email : member.email[0] + '***@example.com' },
          { label: '手机号码', value: shown ? member.phone : member.phone.replace('0000', '****') },
        ]}
      />
      <Button variant="secondary" aria-pressed={shown} onClick={() => reveal(!shown)}>
        {shown ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
        {shown ? '隐藏联系方式' : '查看联系方式'}
      </Button>
    </Card>
  )
}
