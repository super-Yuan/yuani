import { useState } from 'react'
import { AudioLines, RotateCcw, CalendarCheck } from 'lucide-react'
import { Card, GanttChart, Button, Badge } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const bookings = [
  { id: '1', title: '旁白录制', start: '2027-06-01', duration: 3 },
  { id: '2', title: '弦乐四重奏', start: '2027-06-03', duration: 3 },
  { id: '3', title: '鼓组采样', start: '2027-06-06', duration: 2 },
  { id: '4', title: '民谣专辑', start: '2027-06-09', duration: 2 },
]
const day = (item: (typeof bookings)[number]) => Number(item.start.slice(-2))

export default function SoundGantt() {
  const [tasks, setTasks] = useState(bookings)
  const clashes = tasks.flatMap((a, i) =>
    tasks
      .slice(i + 1)
      .filter((b) => day(a) < day(b) + b.duration && day(b) < day(a) + a.duration)
      .map((b) => [a, b]),
  )
  const total = tasks.reduce((sum, task) => sum + task.duration, 0)
  function arrange() {
    let next = 1
    const packed = [...tasks]
      .sort((a, b) => day(a) - day(b))
      .map((task) => {
        const start = '2027-06-' + String(next).padStart(2, '0')
        next += task.duration
        return { ...task, start }
      })
    setTasks(packed)
  }
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <AudioLines size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>回声录音棚 · A 厅</strong>
        <Badge tone={clashes.length ? 'warning' : 'success'}>
          {clashes.length ? clashes.length + ' 处冲突' : '排期可用'}
        </Badge>
      </div>
      <GanttChart
        aria-label="录音棚预约"
        tasks={tasks}
        onChange={setTasks}
        startDate="2027-06-01"
        days={11}
        dayWidth={32}
      />
      <div
        role="status"
        style={{
          display: 'grid',
          gap: 6,
          color: clashes.length ? 'var(--yuani-warning-text)' : 'var(--yuani-success-text)',
          fontSize: 13,
        }}
      >
        {clashes.length === 0 && '全部预约均已错开，还有 ' + (11 - total) + ' 天空档。'}
        {clashes.map(([a, b]) => (
          <span key={a.id + b.id}>
            6 月 {Math.max(day(a), day(b))} 日起，「{a.title}」与「{b.title}」时间重叠。
          </span>
        ))}
        {total > 11 && <strong>总时长超出档期，请先缩短 {total - 11} 天。</strong>}
      </div>
      <div style={row}>
        <Button variant="secondary" onClick={() => setTasks(bookings)}>
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
        <Button disabled={total > 11} style={{ marginLeft: 'auto' }} onClick={arrange}>
          <CalendarCheck size={16} aria-hidden />
          按顺序排满
        </Button>
      </div>
    </Card>
  )
}
