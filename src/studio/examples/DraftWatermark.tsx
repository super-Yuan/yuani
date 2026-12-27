import { useState } from 'react'
import { FileCheck2, RotateCcw } from 'lucide-react'
import { Card, Watermark, Checkbox, Typography, Badge, Button, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const tasks = ['核对刊期与页码', '确认封面插画署名', '检查目录与章节顺序']
export default function DraftWatermark() {
  const [done, setDone] = useState([0])
  const complete = done.length === tasks.length
  return (
    <Card style={stack}>
      <div style={row}>
        <FileCheck2 size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>校样批注</strong>
        <Badge tone={complete ? 'success' : 'primary'}>{complete ? '已核对' : '校对中'}</Badge>
      </div>
      <Watermark
        content={complete ? '校对完成' : '校对稿'}
        color={complete ? 'var(--yuani-success)' : 'var(--yuani-primary)'}
        gap={[52, 26]}
        style={{ ...stack, padding: 18, borderRadius: 12, background: 'var(--yuani-canvas)' }}
      >
        <Typography variant="caption" tone="muted">
          VOL. 08　/　夏季刊
        </Typography>
        <Typography variant="title">岛屿来信</Typography>
        <Typography tone="muted">从灯塔到渡口，沿着回信的地址走过六座小岛。</Typography>
        {tasks.map((task, i) => (
          <label key={task} style={{ ...row, cursor: 'pointer' }}>
            <Checkbox
              checked={done.includes(i)}
              onChange={() => setDone(done.includes(i) ? done.filter((n) => n !== i) : [...done, i])}
            />
            {task}
          </label>
        ))}
      </Watermark>
      <Progress value={Math.round((done.length * 100) / tasks.length)} aria-label="核对进度" />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span role="status">
          已核对 {done.length} / {tasks.length} 项
        </span>
        <Button variant="secondary" onClick={() => setDone([])} disabled={!done.length}>
          <RotateCcw size={15} aria-hidden />
          重新校对
        </Button>
      </div>
    </Card>
  )
}
