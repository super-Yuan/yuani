import { useState } from 'react'
import { Users, Mail, Check, UserPlus } from 'lucide-react'
import { Badge, Button, Card, Notification } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

export default function InviteNotice() {
  const [open, show] = useState(false)
  const [joined, join] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <Users size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>插画共创组</strong>
        <Badge tone={joined ? 'success' : 'primary'}>{joined ? '已加入' : '待接受'}</Badge>
      </div>
      <div style={{ ...stack, gap: 10, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <div style={row}>
          {['林', '苏', '叶', ...(joined ? ['我'] : [])].map((x, i) => (
            <span
              key={x}
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: ['#daebff', '#fde8d4', '#e3dbff', '#cbf6eb'][i],
                color: ['#2151a1', '#934215', '#5437ae', '#046452'][i],
                fontWeight: 600,
              }}
            >
              {x}
            </span>
          ))}
        </div>
        <div style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {joined ? '你已加入小组，可以和其他 3 位成员一起创作。' : '林沐邀请你一起绘制新一期的城市手册。'}
        </div>
      </div>
      {joined ? (
        <Button variant="secondary" onClick={() => join(false)}>
          <Check size={15} />
          重新体验
        </Button>
      ) : (
        <Button disabled={open} onClick={() => show(true)}>
          <Mail size={16} aria-hidden />
          {open ? '等待回应' : '查看邀请'}
        </Button>
      )}
      <Notification
        open={open}
        onOpenChange={show}
        title="收到协作邀请"
        icon={<UserPlus size={18} />}
        duration={0}
        action={{ label: '加入小组', onClick: () => join(true) }}
      >
        插画共创组 · 协作者权限
      </Notification>
    </Card>
  )
}
