import { useState } from 'react'
import { Button, Card, Select, StreamText } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }

const text =
  '新工作区已准备就绪。先在「成员」中邀请同事，再从模板库选择项目计划。完成首次分配后，负责人会收到一条任务提醒。'

export default function TypingStream() {
  const [speed, setSpeed] = useState('18')
  const [round, play] = useState(1)
  const [finished, done] = useState('')
  const [skipped, skip] = useState(false)
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>新成员引导</strong>
        <span style={note}>第 {round} 次</span>
      </div>
      <StreamText
        key={round}
        content={text}
        speed={Number(speed)}
        controls
        onSkip={() => skip(true)}
        onFinish={done}
      />
      <div style={row}>
        <div style={{ maxWidth: '100%', width: 132 }}>
          <Select aria-label="播放速度" value={speed} onChange={(e) => setSpeed(e.currentTarget.value)}>
            <option value="8">慢速</option>
            <option value="18">标准速度</option>
            <option value="48">快速</option>
            <option value="0">即时展示</option>
          </Select>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            done('')
            skip(false)
            play(round + 1)
          }}
        >
          重新播放
        </Button>
      </div>
      <span role="status" style={note}>
        {finished
          ? (skipped ? '已跳过动画' : '已显示全文') + ' · ' + finished.length + ' 字'
          : '播放中可随时调整速度。'}
      </span>
    </Card>
  )
}
