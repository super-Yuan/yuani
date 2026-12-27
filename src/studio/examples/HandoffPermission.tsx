import { useState } from 'react'
import { Button, HumanHandoff } from '../../lib/Primitives.tsx'
const tasks = [
  { id: 'GH-01', name: '可接管', status: '待处理' },
  { id: 'GH-02', name: '只读', status: '进行中' },
  { id: 'GH-03', name: '已完成', status: '已完成' },
]
export default function HandoffPermission() {
  const [selected, pick] = useState(0)
  const [status, update] = useState('待处理')
  const task = tasks[selected]
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {tasks.map((item, i) => (
          <Button
            key={item.id}
            aria-pressed={i === selected}
            variant={i === selected ? 'primary' : 'secondary'}
            onClick={() => pick(i)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      <HumanHandoff
        taskId={task.id}
        title="审核入库照片"
        owner="质检组"
        status={selected === 0 ? status : task.status}
        onChange={selected === 1 ? undefined : (next) => update(next)}
        reasonRequired={false}
      />
    </div>
  )
}
