import { useState, useEffect } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { AgentSteps, Badge, Button, Card, Progress, type AgentStep } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const labels = ['选择组件', '组合布局', '绑定数据', '配置联动']
const notes = ['选中进度条和筛选按钮', '每项任务占一行', '按任务读取完成率', '切换筛选条件，查看剩余任务']
const tasks = [
  { title: '设计评审', progress: 100 },
  { title: '图标验收', progress: 68 },
  { title: '文案校对', progress: 40 },
]

export default function AssemblyTrace() {
  const [index, seek] = useState(0)
  const [playing, play] = useState(false)
  const [filtered, filter] = useState(false)
  const last = index === labels.length - 1
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (index + 1 === labels.length - 1) play(false)
      seek(index + 1)
    }, 1600)
    return () => window.clearTimeout(timer)
  }, [playing, index])
  const events: AgentStep[] = labels.map((title, i) => ({
    id: String(i),
    title,
    status: i <= index ? 'done' : playing && i === index + 1 ? 'running' : 'pending',
  }))
  const visible = tasks.filter((task) => !filtered || task.progress < 100)
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>任务进度 · 组装回放</strong>
        <Button
          variant="secondary"
          aria-label="从头开始"
          onClick={() => {
            seek(0)
            play(false)
            filter(false)
          }}
        >
          <RotateCcw size={15} aria-hidden />
        </Button>
        <Button
          onClick={() => {
            if (last) {
              seek(0)
              filter(false)
            }
            play(!playing)
          }}
        >
          {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
          {playing ? '暂停' : last ? '重播' : index ? '继续' : '播放'}
        </Button>
      </div>
      <AgentSteps
        items={events}
        compact
        selectedId={String(index)}
        onSelect={(id) => {
          seek(Number(id))
          play(false)
          filter(false)
        }}
      />
      <div
        style={{
          ...frame,
          background: 'var(--yuani-canvas)',
          padding: 14,
          borderRadius: 'var(--yuani-radius-md)',
          gap: 10,
        }}
      >
        <div style={row}>
          <Badge tone="primary">{index + 1} / 4</Badge>
          <span role="status" style={muted}>
            {notes[index]}
          </span>
        </div>
        {index === 0 ? (
          <div style={row}>
            <Badge>Progress</Badge>
            <Badge>Button</Badge>
          </div>
        ) : (
          visible.map((task, i) => (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr)',
                alignItems: 'center',
                gap: 12,
              }}
              key={task.title}
            >
              <span style={muted}>{index < 2 ? '任务 ' + (i + 1) : task.title}</span>
              <Progress
                aria-label={index < 2 ? '待绑定' : task.title}
                value={index < 2 ? 0 : task.progress}
                showLabel={index >= 2}
              />
            </div>
          ))
        )}
        {last && (
          <Button variant="secondary" onClick={() => filter(!filtered)}>
            {filtered ? '显示全部' : '只看未完成'}
          </Button>
        )}
      </div>
    </Card>
  )
}
