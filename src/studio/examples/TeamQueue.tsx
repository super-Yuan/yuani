import { useState } from 'react'
import { AgentTeam, Button, Card } from '../../lib/Primitives.tsx'
const jobs = ['确认标题', '核对时间', '复查图片', '校准色彩', '检查排版', '验证外链', '核对引用'].map(
  (task, i) => ({
    id: 'work-' + i,
    name: ['撰稿', '校对', '视觉', '调色', '排版', '测试', '检索'][i] + '助手',
    task,
    status: i < 4 ? '已完成' : i === 4 ? '进行中' : i === 5 ? '已暂停' : '待处理',
  }),
)
export default function TeamQueue() {
  const [locked, lock] = useState(false)
  const [active, select] = useState(jobs[0].id)
  const [owner, filter] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Button
          disabled={locked}
          variant="secondary"
          onClick={() => {
            filter('')
            select(jobs[5].id)
          }}
        >
          定位已暂停任务
        </Button>
        <Button variant="secondary" onClick={() => lock(!locked)}>
          {locked ? '解除锁定' : '锁定面板'}
        </Button>
      </div>
      <AgentTeam
        aria-label="发布前检查"
        disabled={locked}
        items={jobs}
        activeId={active}
        onSelect={select}
        filter={owner}
        onFilter={filter}
      />
    </Card>
  )
}
