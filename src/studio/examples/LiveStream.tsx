import { useEffect, useState } from 'react'
import { Button, Card, StreamText } from '../../lib/Primitives.tsx'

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

const chunks = [
  '本周收到 48 条工单，',
  '已处理 41 条。\n',
  '剩余工单中，3 条等待客户补充截图，',
  '4 条由服务团队继续排查。\n',
  '请在周五前确认未结事项的下一次跟进时间。',
]
export default function LiveStream() {
  const [count, receive] = useState(0)
  const [paused, pause] = useState(false)
  const [round, reset] = useState(0)
  const [finished, complete] = useState(false)
  const incoming = count < chunks.length
  useEffect(() => {
    if (!incoming) return
    const timer = window.setTimeout(() => receive(count + 1), 1250)
    return () => window.clearTimeout(timer)
  }, [count, incoming, round])
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>工单简报</strong>
        <span style={note}>
          已收 {count} / {chunks.length} 段
        </span>
      </div>
      <StreamText
        key={round}
        content={chunks.slice(0, count).join('')}
        streaming={incoming}
        speed={16}
        paused={paused}
        onPausedChange={pause}
        controls
        onFinish={() => complete(true)}
      />
      <span style={note}>
        {finished ? '所有分段已接收并显示。' : '本地模拟分段返回。暂停仅停止播放，仍会继续接收分段。'}
      </span>
      <div style={row}>
        <Button disabled={!incoming} onClick={() => receive(count + 1)}>
          立即接收一段
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            reset(round + 1)
            complete(false)
            pause(false)
            receive(0)
          }}
        >
          重新接收
        </Button>
      </div>
    </Card>
  )
}
