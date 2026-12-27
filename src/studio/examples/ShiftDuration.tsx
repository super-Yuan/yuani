import { useState } from 'react'
import { Moon, Sunrise } from 'lucide-react'
import { TimePicker, Card, Badge, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

function clock(minutes: number) {
  return (
    String(Math.floor(minutes / 60) % 24).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  )
}
export default function ShiftDuration() {
  const [start, choose] = useState('21:30')
  const [duration, change] = useState(480)
  const [saved, save] = useState(false)
  const [hours, minutes] = start.split(':').map(Number)
  const end = hours * 60 + minutes + duration
  const pause = duration >= 360 ? 30 : 0
  const net = duration - pause
  return (
    <Card style={stack}>
      <div style={row}>
        <Moon size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>夜间值班安排</strong>
        <Badge tone={saved ? 'success' : 'primary'}>{saved ? '本页已保存' : '排班预览'}</Badge>
      </div>
      <div style={{ ...stack, gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,148px),1fr))' }}>
        <div style={{ ...stack, gap: 6 }}>
          <span style={note}>上班时间</span>
          <TimePicker
            aria-label="上班时间"
            minuteStep={15}
            value={start}
            clearable={false}
            onChange={(time) => {
              choose(time)
              save(false)
            }}
          />
        </div>
        <div style={{ ...stack, gap: 6 }}>
          <span style={note}>班次时长</span>
          <TimePicker
            mode="duration"
            aria-label="班次时长"
            min={60}
            max={720}
            step={15}
            presets={[240, 360, 480, 540, 600, 720]}
            value={duration}
            onChange={(time) => {
              change(time)
              save(false)
            }}
          />
        </div>
      </div>
      <div style={{ ...panel, background: 'var(--yuani-primary-soft)' }} role="status">
        <span style={{ ...row, ...note }}>
          <Sunrise aria-hidden size={17} />
          预计下班
        </span>
        <strong style={{ fontSize: 22, color: 'var(--yuani-primary)' }}>
          {end >= 1440 ? '次日 ' : '当日 '}
          {clock(end)}
        </strong>
        <span>
          休息 {pause} 分钟 · 工作 {Math.floor(net / 60)} 小时
          {net % 60 > 0 ? ' ' + (net % 60) + ' 分钟' : ''}
        </span>
        <span style={note}>本班次满 6 小时安排 30 分钟休息，计入班次总时长。</span>
      </div>
      <Button disabled={saved} onClick={() => save(true)}>
        {saved ? '排班已保存' : '保存排班'}
      </Button>
    </Card>
  )
}
