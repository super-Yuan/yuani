import { useState } from 'react'
import { Piano, RotateCcw } from 'lucide-react'
import { TimePicker, Card, Badge, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

const goal = 90
export default function SessionDuration() {
  const [minutes, change] = useState(25)
  const [sessions, record] = useState([20, 15])
  const logged = sessions.reduce((sum, n) => sum + n, 0)
  const remaining = Math.max(goal - logged, 0)
  return (
    <Card style={stack}>
      <style>{`@media (prefers-reduced-motion:no-preference){
      .piano-time span{transition:width .32s var(--yuani-ease-out)}
    }`}</style>
      <div style={row}>
        <Piano aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>今日钢琴练习</strong>
        <Badge tone={remaining ? 'primary' : 'success'}>
          {remaining ? '第 ' + (sessions.length + 1) + ' 次' : '完成目标'}
        </Badge>
      </div>
      <div style={panel}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>
            {logged} / {goal} 分钟
          </strong>
          <span style={note}>本次 +{minutes}</span>
        </div>
        <div
          className="piano-time"
          aria-hidden
          style={{
            display: 'flex',
            borderRadius: 10,
            background: 'var(--yuani-border)',
            height: 12,
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              background: 'var(--yuani-primary)',
              width: Math.min(logged / goal, 1) * 100 + '%',
            }}
          />
          <span
            style={{
              background: 'var(--yuani-success)',
              width: (Math.min(minutes, remaining) / goal) * 100 + '%',
            }}
          />
        </div>
        <span role="status" style={note}>
          {!remaining
            ? '已达成今日目标。'
            : minutes >= remaining
              ? '本次练习后即可达标。'
              : '练习后还差 ' + (remaining - minutes) + ' 分钟。'}
        </span>
      </div>
      <TimePicker
        mode="duration"
        aria-label="本次练习时长"
        value={minutes}
        onChange={change}
        min={5}
        max={120}
        step={5}
        presets={[10, 15, 25, 30, 45, 60]}
      />
      <div style={row}>
        <Button
          variant="secondary"
          disabled={!sessions.length}
          onClick={() => record(sessions.slice(0, -1))}
        >
          <RotateCcw aria-hidden size={15} />
          撤销
        </Button>
        <Button style={{ flex: 1 }} onClick={() => record([...sessions, minutes])}>
          记录练习
        </Button>
      </div>
    </Card>
  )
}
