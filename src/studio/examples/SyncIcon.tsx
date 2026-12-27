import { useEffect, useState } from 'react'
import { NotebookTabs } from 'lucide-react'
import { Icon, Card, Button, Progress, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function SyncIcon() {
  const [stage, change] = useState<'idle' | 'busy' | 'paused' | 'done'>('idle')
  const [count, setCount] = useState(0)
  const busy = stage === 'busy',
    done = stage === 'done'
  useEffect(() => {
    if (!busy) return
    if (count === 8) {
      change('done')
      return
    }
    const timer = setTimeout(() => setCount((n) => n + 1), 420)
    return () => clearTimeout(timer)
  }, [busy, count])
  return (
    <Card style={stack}>
      <div style={row}>
        <NotebookTabs size={18} color="var(--yuani-primary)" aria-hidden />
        <strong>手记归档</strong>
      </div>
      <div
        style={{
          ...stack,
          justifyItems: 'center',
          padding: 22,
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            background: done ? 'var(--yuani-success-soft)' : 'var(--yuani-primary-soft)',
            width: 76,
            height: 76,
            color: done ? 'var(--yuani-success-text)' : 'var(--yuani-primary)',
          }}
        >
          <Icon
            key={stage}
            name={done ? 'circle-check' : busy ? 'loader-circle' : stage === 'paused' ? 'pause' : 'folder'}
            spin={busy}
            size={38}
          />
        </div>
        <strong role="status">
          {{ idle: '等待归档', busy: '正在整理', paused: '已暂停', done: '归档完成' }[stage]} · {count} / 8
        </strong>
        <Progress aria-label="归档进度" max={8} value={count} showLabel={false} />
      </div>
      <Typography tone="muted" variant="caption">
        模拟整理八篇手记，可随时暂停和继续。
      </Typography>
      <div style={row}>
        <Button
          variant="secondary"
          disabled={stage === 'idle'}
          onClick={() => {
            setCount(0)
            change('idle')
          }}
        >
          <Icon name="refresh-cw" size={15} />
          重置
        </Button>
        <Button style={{ flex: 1 }} disabled={done} onClick={() => change(busy ? 'paused' : 'busy')}>
          <Icon name={busy ? 'pause' : done ? 'check' : 'play'} size={15} />
          {busy ? '暂停' : done ? '已完成' : stage === 'idle' ? '开始归档' : '继续归档'}
        </Button>
      </div>
    </Card>
  )
}
