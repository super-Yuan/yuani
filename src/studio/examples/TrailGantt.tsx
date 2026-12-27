import { useState } from 'react'
import { Trees } from 'lucide-react'
import { Badge, Card, GanttChart, Segmented, Slider } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const sections = [
  { id: 'a', title: '林间栈道', start: '2027-05-01', duration: 4, progress: 100, color: '#339576' },
  { id: 'b', title: '溪流吊桥', start: '2027-05-03', duration: 5, progress: 65, color: '#4181d1' },
  { id: 'c', title: '观景平台', start: '2027-05-06', duration: 4, progress: 25, color: '#9470cb' },
]

export default function TrailGantt() {
  const [tasks, setTasks] = useState(sections)
  const [scale, zoom] = useState('紧凑')
  const finish = Math.max(...tasks.map((t) => Number(t.start.slice(-2)) + t.duration - 1))
  const done = tasks.filter((t) => t.progress === 100).length
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <Trees size={18} color="var(--yuani-success-text)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>青松岭步道</strong>
        <Segmented options={['紧凑', '宽松']} value={scale} onChange={zoom} aria-label="日期密度" />
      </div>
      <div style={row} role="status">
        <Badge tone={finish < 10 ? 'success' : 'warning'}>
          {finish < 10 ? '计划 5 月 10 日开放' : '最早 5 月 ' + (finish + 1) + ' 日开放'}
        </Badge>
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {done} / {tasks.length} 段已完工
        </span>
      </div>
      <GanttChart
        aria-label="步道施工计划"
        startDate="2027-05-01"
        days={12}
        markerDate="2027-05-10"
        dayWidth={scale === '紧凑' ? 32 : 56}
        tasks={tasks}
        onChange={setTasks}
      />
      {tasks.map((task) => (
        <label key={task.id} style={{ ...row, fontSize: 13 }}>
          <span>{task.title}</span>
          <Slider
            aria-label={task.title + '进度'}
            step={5}
            value={task.progress}
            style={{ flex: '1 1 64px', minWidth: 0 }}
            onChange={(progress) =>
              setTasks((list) => list.map((item) => (item.id === task.id ? { ...item, progress } : item)))
            }
          />
          <span style={{ minWidth: 40, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {task.progress}%
          </span>
        </label>
      ))}
    </Card>
  )
}
