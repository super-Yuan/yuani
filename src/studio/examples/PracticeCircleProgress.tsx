import { useState } from 'react'
import { Piano } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

const days = ['一', '二', '三', '四', '五', '六', '日']

export default function PracticeCircleProgress() {
  const [played, record] = useState(['一', '三', '四'])
  const [goal, plan] = useState(5)
  const done = played.length >= goal
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
      <div style={row}>
        <Piano size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>本周练琴</strong>
        <Badge role="status" tone={done ? 'success' : 'neutral'}>
          {done ? '已达标' : '还需练习 ' + (goal - played.length) + ' 天'}
        </Badge>
      </div>
      <div style={{ ...row, gap: 16 }}>
        <Progress
          mode="circle"
          aria-label="本周练习进度"
          aria-valuetext={'已练习 ' + played.length + ' 天，目标 ' + goal + ' 天'}
          value={played.length}
          max={goal}
          tone={done ? 'success' : 'primary'}
        />
        <div style={{ display: 'grid', gap: 10 }}>
          <strong>每周目标</strong>
          <div style={row}>
            {[3, 5, 7].map((n) => (
              <Button
                key={n}
                style={{ paddingInline: 9 }}
                variant={n === goal ? 'primary' : 'secondary'}
                aria-pressed={n === goal}
                onClick={() => plan(n)}
              >
                {n} 天
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          选择练习日 · 已打卡 {played.length} 天
        </span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
          {days.map((day) => {
            const checked = played.includes(day)
            return (
              <Button
                key={day}
                style={{ minWidth: 0, paddingInline: 0 }}
                variant={checked ? 'primary' : 'secondary'}
                aria-label={'周' + day}
                aria-pressed={checked}
                onClick={() => record(checked ? played.filter((x) => x !== day) : [...played, day])}
              >
                {day}
              </Button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
