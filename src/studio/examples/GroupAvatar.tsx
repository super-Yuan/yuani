import { useState } from 'react'
import { Users, Plus } from 'lucide-react'
import { Avatar, Badge, Button, Card } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const members = ['许然', '舒禾', '叶清', '宋星', '顾琛', '苏岚', '乔木'].map((name, i) => ({
  key: name,
  name,
  tone: (['primary', 'success', 'warning', 'info'] as const)[i % 4],
}))
export default function GroupAvatar() {
  const [active, set] = useState(5)
  const next = members[active]
  return (
    <Card style={stack}>
      <div style={row}>
        <Users size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>项目成员</strong>
        <Badge tone="primary" role="status">
          {active} / 7 人
        </Badge>
      </div>
      <div style={{ ...stack, gap: 12, background: 'var(--yuani-canvas)', padding: 16, borderRadius: 12 }}>
        <strong>春日市集 · 策划组</strong>
        <Avatar
          mode="group"
          items={members.slice(0, active)}
          size={40}
          maxCount={3}
          aria-label="策划组成员"
        />
      </div>
      <div style={{ ...row, minHeight: 40 }}>
        {next ? (
          <>
            <Avatar name={next.name} tone={next.tone} size={32} />
            <span>{next.name}</span>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>待加入</span>
          </>
        ) : (
          <Badge tone="success">全员已加入</Badge>
        )}
      </div>
      <div style={row}>
        <Button disabled={!next} style={{ flex: 1 }} onClick={() => set(active + 1)}>
          <Plus size={16} aria-hidden />
          添加成员
        </Button>
        <Button variant="secondary" disabled={active <= 5} onClick={() => set(active - 1)}>
          撤销
        </Button>
      </div>
    </Card>
  )
}
