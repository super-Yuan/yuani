import { useEffect, useState } from 'react'
import { Badge, Bubble, Button, Card } from '../../lib/Primitives.tsx'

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
const chunks = [
  '今天已完成',
  ' **12 项** ',
  '移动端回归测试，',
  '还剩两项',
  '需要在周五前确认。',
  '\n\n',
  '1. 在真机上',
  '复测窄屏菜单，',
  '确认横屏布局。',
  '\n',
  '2. 邀请设计师',
  '复核深色模式下的',
  '输入框与提示文字。',
  '\n\n',
  '建议把复核',
  '安排在明早，',
  '为发布留出',
  '一天修复时间。',
]

export default function StreamBubble() {
  const [step, move] = useState(0)
  const [paused, pause] = useState(false)
  const done = step === chunks.length
  useEffect(() => {
    if (paused || done) return
    const timer = window.setInterval(() => move((n) => Math.min(n + 1, chunks.length)), 270)
    return () => window.clearInterval(timer)
  }, [paused, done])
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>发布简报</strong>
        <Badge tone="info">本地流式演示</Badge>
      </div>
      <Bubble role="user" content="周五发布之前，还有哪些事要跟进？" />
      <Bubble
        format="markdown"
        name="项目助手"
        content={chunks.slice(0, step).join('')}
        status={done ? 'done' : paused ? 'stopped' : step === 0 ? 'loading' : 'streaming'}
        onRetry={done ? () => move(0) : undefined}
      />
      {!done && (
        <div style={row}>
          <span style={{ marginRight: 'auto', color: 'var(--yuani-muted)' }}>
            已接收 {step} / {chunks.length} 段
          </span>
          <Button variant="secondary" onClick={() => pause(!paused)}>
            {paused ? '继续生成' : '停止生成'}
          </Button>
        </div>
      )}
    </Card>
  )
}
