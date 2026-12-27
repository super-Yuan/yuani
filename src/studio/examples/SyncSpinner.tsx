import { useEffect, useState } from 'react'
import { Cloud, FileText, CloudUpload } from 'lucide-react'
import { Card, Spinner, Button, Switch, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function SyncSpinner() {
  const [fast, simulate] = useState(false)
  const [phase, move] = useState<'idle' | 'sync' | 'done'>('idle')
  const busy = phase === 'sync'
  useEffect(() => {
    if (!busy) return
    const task = setTimeout(() => move('done'), fast ? 100 : 1900)
    return () => clearTimeout(task)
  }, [fast, busy])
  return (
    <Card style={stack}>
      <div style={row}>
        <Cloud aria-hidden color="var(--yuani-primary)" size={19} />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>云笔记</strong>
        <label style={{ ...row, gap: 8, cursor: 'pointer' }}>
          <Switch
            disabled={busy}
            checked={fast}
            onChange={(e) => {
              simulate(e.currentTarget.checked)
              move('idle')
            }}
          />
          快速响应
        </label>
      </div>
      <div style={{ ...row, padding: 16, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <FileText size={22} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>采访提纲.md</strong>
        {phase === 'done' ? (
          <Badge tone="success" role="status">
            已同步
          </Badge>
        ) : (
          <Badge tone="neutral">{busy ? '同步中' : '有更改'}</Badge>
        )}
      </div>
      <span style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--yuani-muted)' }}>
        模拟耗时 {fast ? '100 毫秒' : '1.9 秒'}，等待超过 300 毫秒才显示动画，避免短任务闪烁。
      </span>
      <div style={row}>
        <Button style={{ flex: '1 0 auto' }} disabled={busy} onClick={() => move('sync')}>
          {busy ? (
            <Spinner tone="inherit" variant="dots" size={18} delay={300} aria-label="同步中" />
          ) : (
            <CloudUpload size={17} aria-hidden />
          )}
          {busy ? '正在同步' : phase === 'done' ? '再次同步' : '模拟同步'}
        </Button>
        {busy && (
          <Button variant="secondary" onClick={() => move('idle')}>
            取消
          </Button>
        )}
      </div>
    </Card>
  )
}
