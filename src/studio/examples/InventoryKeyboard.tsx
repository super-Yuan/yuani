import { useState } from 'react'
import { Boxes } from 'lucide-react'
import { NumberKeyboard, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  gap: 8,
  background: 'var(--yuani-canvas)',
  padding: 16,
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

export default function InventoryKeyboard() {
  const [stock, save] = useState(86)
  const [delta, report] = useState<number>()
  return (
    <Card style={{ ...stack, maxWidth: 440, margin: 'auto' }}>
      <div style={row}>
        <Boxes size={20} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>仓库盘点</strong>
        <Badge tone="primary">A 区 03 架</Badge>
      </div>
      <div style={panel}>
        <span>原木相框 · 现有 {stock} 件</span>
        {delta !== undefined && (
          <strong role="status" style={{ color: 'var(--yuani-success-text)' }}>
            {delta === 0 ? '账实相符' : (delta > 0 ? '盘盈 ' : '盘亏 ') + Math.abs(delta) + ' 件'}
            ，已更新本页库存
          </strong>
        )}
      </div>
      <NumberKeyboard
        label="实盘数量"
        unit="件"
        min={0}
        max={999}
        maxLength={3}
        defaultValue="84"
        confirmLabel="盘点"
        onChange={() => report(undefined)}
        onConfirm={(value) => {
          report(Number(value) - stock)
          save(Number(value))
        }}
      />
    </Card>
  )
}
