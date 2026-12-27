import { useState } from 'react'
import { Scale } from 'lucide-react'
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

export default function WeightKeyboard() {
  const [draft, change] = useState('-0.125')
  const [saved, save] = useState('')
  return (
    <Card style={{ ...stack, maxWidth: 440, margin: 'auto' }}>
      <div style={row}>
        <Scale aria-hidden size={19} />
        <strong style={{ marginRight: 'auto' }}>称重校准</strong>
        <Badge tone={saved ? 'success' : 'primary'}>{saved ? '已校准' : '预览'}</Badge>
      </div>
      <div style={panel}>
        <span>毛重 2.480 kg · 修正范围 ±1 kg</span>
        <strong style={{ fontSize: 22 }} role="status">
          净重 {draft && Math.abs(Number(draft)) <= 1 ? (2.48 + Number(draft)).toFixed(3) : '—'} kg
        </strong>
      </div>
      <NumberKeyboard
        mode="decimal"
        label="修正量"
        allowNegative
        precision={3}
        min={-1}
        max={1}
        unit="kg"
        confirmLabel="应用"
        value={draft}
        onChange={(v) => {
          change(v)
          save('')
        }}
        onConfirm={save}
      />
    </Card>
  )
}
