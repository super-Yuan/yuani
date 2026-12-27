import { useEffect, useState } from 'react'
import { Badge, Button, Card, Sender } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
}
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const panel = {
  padding: 'var(--yuani-space-3)',
  borderRadius: 'var(--yuani-radius-md)',
  background: 'var(--yuani-canvas)',
  lineHeight: 1.75,
  overflowWrap: 'anywhere',
} as const
const notes = '周一先发邀请。\n林简确认场地。\n周三收齐演示材料。\n沈云跟进现场设备。'
export default function SummarySender() {
  const [text, edit] = useState(notes)
  const [points, collect] = useState<string[]>([])
  const [shown, reveal] = useState(0)
  const [active, play] = useState(false)
  const busy = active && shown < points.length
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => reveal((n) => n + 1), 850)
    return () => window.clearTimeout(timer)
  }, [busy, shown])
  function start(value: string) {
    const lines = value
      .split(/[。；！!;\n]+/)
      .map((line) => line.trim())
      .filter(Boolean)
    collect(lines.length ? lines : [value])
    reveal(0)
    play(true)
  }
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>会议记录转清单</strong>
        <Badge>本地分句</Badge>
      </div>
      <Sender
        value={text}
        onValueChange={(value) => {
          edit(value)
          collect([])
          reveal(0)
          play(false)
        }}
        busy={busy}
        onSend={start}
        clearOnSend={false}
        onStop={() => play(false)}
        maxLength={400}
        sendLabel="整理要点"
        placeholder="粘贴会议内容…"
      />
      <div style={panel}>
        <div style={row}>
          <strong role="status" style={{ marginRight: 'auto' }}>
            {!points.length
              ? '按标点或换行拆分'
              : (busy ? '整理中' : shown < points.length ? '已停止' : '整理完成') +
                ' · ' +
                shown +
                ' / ' +
                points.length}
          </strong>
          {!busy && shown < points.length && (
            <Button variant="secondary" onClick={() => play(true)}>
              继续生成
            </Button>
          )}
        </div>
        {!!shown && (
          <ol style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            {points.slice(0, shown).map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  )
}
