import { useState } from 'react'
import { ListChecks, Plus, Minus, RotateCcw } from 'lucide-react'
import { Button, Card, Badge, Switch } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

export default function LimitBadge() {
  const [value, set] = useState(98)
  const [compact, limit] = useState(false)
  const cap = compact ? 9 : 99
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>待审队列</strong>
        <label style={{ ...row, fontSize: 13, cursor: 'pointer' }}>
          <Switch checked={compact} onChange={(e) => limit(e.target.checked)} />
          精简显示
        </label>
      </div>
      <div
        style={{ ...row, gap: 24, padding: '26px 20px', background: 'var(--yuani-canvas)', borderRadius: 12 }}
      >
        <Badge mode="count" count={value} max={cap} tone="primary" aria-label={value + ' 项待审核'}>
          <span
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 50,
              height: 50,
              background: 'var(--yuani-surface)',
              color: 'var(--yuani-primary)',
              borderRadius: 14,
              boxShadow: 'var(--yuani-shadow)',
            }}
          >
            <ListChecks size={25} aria-hidden />
          </span>
        </Badge>
        <div>
          <strong style={{ fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>{value}</strong> 项待审
          <div style={{ color: 'var(--yuani-muted)', fontSize: 12, marginTop: 4 }}>
            超过 {cap} 项显示 {cap}+
          </div>
        </div>
      </div>
      <div style={row}>
        <Button onClick={() => set(value + 5)} style={{ flex: '1 0 auto' }}>
          <Plus size={15} aria-hidden />
          新增 5 项
        </Button>
        <Button
          variant="secondary"
          disabled={!value}
          onClick={() => set(Math.max(0, value - 5))}
          style={{ flex: '1 0 auto' }}
        >
          <Minus size={15} aria-hidden />
          处理 5 项
        </Button>
        <Button
          variant="secondary"
          aria-label="重置数量"
          style={{ paddingInline: 10 }}
          onClick={() => set(98)}
        >
          <RotateCcw size={15} aria-hidden />
        </Button>
      </div>
    </Card>
  )
}
