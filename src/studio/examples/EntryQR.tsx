import { useState, useEffect } from 'react'
import { LibraryBig } from 'lucide-react'
import { Badge, Card, Button, Typography, QRCode } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function EntryQR() {
  const [version, renew] = useState(1),
    [status, change] = useState<'active' | 'loading' | 'expired'>('active')
  useEffect(() => {
    if (status !== 'loading') return
    const timer = setTimeout(() => {
      renew((n) => n + 1)
      change('active')
    }, 980)
    return () => clearTimeout(timer)
  }, [status])
  const id = 'P-' + String(version).padStart(3, '0')
  return (
    <Card style={stack}>
      <div style={row}>
        <LibraryBig aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>晨光书社</strong>
        <Badge>访客演示</Badge>
      </div>
      <div
        style={{
          ...stack,
          justifyItems: 'center',
          padding: '20px 12px',
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        <Typography variant="subtitle" role="status">
          {status === 'loading' ? '正在更新' : status === 'active' ? '当日参观码' : '参观码已过期'}
        </Typography>
        <QRCode
          value={'晨光书社 · 参观演示 ' + id}
          level="Q"
          aria-label="参观二维码"
          size={168}
          status={status}
          onRefresh={() => change('loading')}
        />
        <Typography tone="muted" style={{ letterSpacing: 2, fontVariantNumeric: 'tabular-nums' }}>
          {id}
        </Typography>
      </div>
      <Typography variant="caption" tone="muted">
        仅在本页模拟过期与刷新，不具备门禁功能。
      </Typography>
      <Button variant="secondary" disabled={status !== 'active'} onClick={() => change('expired')}>
        模拟过期
      </Button>
    </Card>
  )
}
