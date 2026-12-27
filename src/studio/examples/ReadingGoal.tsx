import { useState } from 'react'
import { BookOpen, Plus, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

export default function ReadingGoal() {
  const [minutes, record] = useState(90)
  const done = minutes >= 150
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <BookOpen size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>每周阅读</strong>
        <Badge tone={done ? 'success' : 'primary'}>{done ? '目标达成' : '本周目标'}</Badge>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <Progress
          aria-label="阅读时长"
          aria-valuetext={minutes + ' 分钟，共 150 分钟'}
          mode="circle"
          style={{ width: 96 }}
          value={minutes}
          max={150}
          tone={done ? 'success' : 'primary'}
        />
        <div style={{ display: 'grid', gap: 6 }}>
          <div>
            <strong style={{ fontSize: 25, fontVariantNumeric: 'tabular-nums' }}>{minutes}</strong> / 150 分钟
          </div>
          <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
            {done ? '本周目标已达成' : '再读 ' + (150 - minutes) + ' 分钟就能完成'}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button style={{ flex: '1 0 auto' }} disabled={done} onClick={() => record(minutes + 15)}>
          <Plus size={15} aria-hidden />
          记录 15 分钟
        </Button>
        <Button variant="secondary" disabled={minutes === 90} onClick={() => record(minutes - 15)}>
          <Undo2 size={15} aria-hidden />
          撤销
        </Button>
      </div>
    </Card>
  )
}
