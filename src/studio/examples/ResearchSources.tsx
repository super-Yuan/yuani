import { useState } from 'react'
import { Bubble, Button, Card, Sources } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  width: '100%',
  maxWidth: 500,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  fontSize: 'var(--yuani-text-sm)',
} as const
const notes = [
  {
    id: 'walk',
    title: '可用性走查 · 任务 03',
    excerpt: '8 位参与者中有 5 位在提交前返回上一步，检查筛选条件有没有保存。',
    action: '把已选条件显示在提交按钮上方。',
  },
  {
    id: 'calls',
    title: '回访记录 · 第 12 周',
    excerpt: '“重新打开导出弹窗就要再选一遍日期，我一般会先把范围写下来。”',
    action: '重新打开弹窗时恢复上次的日期范围。',
  },
  {
    id: 'events',
    title: '行为分析 · 导出流程',
    excerpt: '本次样本中，30 次重复提交有 21 次发生在首个任务返回结果之前。',
    action: '增加进度提示，完成前禁用重复提交。',
  },
]
export default function ResearchSources() {
  const [selected, choose] = useState('walk')
  const current = notes.find((n) => n.id === selected) ?? notes[0]
  return (
    <Card style={frame}>
      <Bubble
        name="调研助手"
        format="markdown"
        content="**如何减少重复导出？** 用户在提交前后都需要更明确的反馈。先确认筛选条件，再展示任务状态。"
      />
      <Sources items={notes} selectedId={selected} onSelect={choose} />
      <div style={{ ...frame, gap: 10, fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>建议改进</strong>
          <Button
            variant="secondary"
            onClick={() => choose(notes[(notes.indexOf(current) + 1) % notes.length].id)}
          >
            下一条依据
          </Button>
        </div>
        <span role="status">{current.action}</span>
      </div>
    </Card>
  )
}
