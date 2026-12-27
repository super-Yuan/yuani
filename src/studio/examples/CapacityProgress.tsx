import { useState } from 'react'
import { Plus, Minus, Users } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

export default function CapacityProgress() {
  const [count, update] = useState(18)
  const full = count === 24
  const tone = full ? 'danger' : count >= 20 ? 'warning' : 'success'
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Users size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>团队许可</strong>
        <Badge tone={tone}>{full ? '席位已满' : count >= 20 ? '即将用完' : '余量充足'}</Badge>
      </div>
      <div
        style={{ display: 'grid', gap: 10, padding: 16, borderRadius: 10, background: 'var(--yuani-canvas)' }}
      >
        <span>
          已分配 <strong style={{ fontSize: 22 }}>{count}</strong> / 24 席
        </span>
        <Progress tone={tone} value={count} max={24} aria-label="席位使用率" />
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {full ? '请先释放席位，再添加新成员。' : '还可分配 ' + (24 - count) + ' 个席位'}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button style={{ flex: '1 0 auto' }} disabled={full} onClick={() => update(count + 2)}>
          <Plus size={14} aria-hidden />
          分配 2 席
        </Button>
        <Button variant="secondary" disabled={!count} onClick={() => update(count - 2)}>
          <Minus size={14} aria-hidden />
          释放 2 席
        </Button>
      </div>
    </Card>
  )
}
