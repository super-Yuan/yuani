import { useState } from 'react'
import { Landmark, Users } from 'lucide-react'
import { TimePicker, Card, Badge, Button, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

const tours = [
  { value: '09:30', group: '常设展', remaining: 2 },
  { value: '11:00', group: '常设展', remaining: 6 },
  { value: '14:00', group: '常设展', remaining: 3 },
  { value: '13:00', group: '特展', remaining: 0 },
  { value: '15:00', group: '特展', remaining: 4 },
  { value: '16:30', group: '特展', remaining: 8 },
]
export default function GuidedTimeSlots() {
  const [party, change] = useState('2 人')
  const [time, choose] = useState('09:30')
  const [saved, save] = useState(false)
  const people = parseInt(party)
  const options = tours.map((t) => {
    const short = t.remaining > 0 && t.remaining < people
    return { ...t, disabled: short, hint: short ? '仅余 ' + t.remaining + ' 位' : undefined }
  })
  const target = options.find((t) => t.value === time)
  const available = target && target.remaining >= people
  return (
    <Card style={stack}>
      <div style={row}>
        <Landmark size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>艺术馆导览</strong>
        <Badge tone="primary">{options.filter((t) => t.remaining >= people).length} 场可选</Badge>
      </div>
      <Segmented
        block
        aria-label="同行人数"
        options={['1 人', '2 人', '4 人', '6 人']}
        value={party}
        onChange={(v) => {
          change(v)
          save(false)
        }}
      />
      <TimePicker
        mode="slots"
        aria-label="导览场次"
        options={options}
        value={time}
        onChange={(value) => {
          choose(value)
          save(false)
        }}
        clearable={false}
      />
      <div
        role="status"
        style={{
          ...panel,
          background: available ? 'var(--yuani-canvas)' : 'var(--yuani-warning-soft)',
        }}
      >
        <strong style={row}>
          <Users aria-hidden size={17} />
          {party} · {target?.group} · {time}
        </strong>
        <span style={note}>
          {available
            ? saved
              ? '导览名额已在本页保留。'
              : '导览约 45 分钟，请提前 10 分钟集合。'
            : '所选场次名额不足，请重新选场。'}
        </span>
      </div>
      <Button
        variant={saved ? 'secondary' : 'primary'}
        disabled={!available}
        onClick={() => save(!saved)}
      >
        {saved ? '取消预约' : '确认人数与场次'}
      </Button>
    </Card>
  )
}
