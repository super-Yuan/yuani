import { useState } from 'react'
import { Card, Badge, ChangeSet } from '../../lib/Primitives.tsx'
const plans = [
  {
    id: 'A',
    label: '轻量版',
    field: '月费',
    before: '59',
    after: '49',
    reason: '与季度活动落地页同步，每月减 10 元。',
  },
  {
    id: 'B',
    label: '专业版',
    field: '月费',
    before: '139',
    after: '119',
    reason: '按最新合同的续约价执行。',
  },
  { id: 'C', label: '团队版', field: '月费', before: '329', after: '299', reason: '调整至新客价上限。' },
]
export default function ChangePricing() {
  const [prices, setPrices] = useState<Record<string, string>>({ A: '59', B: '139', C: '329' })
  const [focus, show] = useState('A')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>订阅方案</strong>
        <Badge tone="primary">
          {plans.find((p) => p.id === focus)?.label} · ¥{prices[focus]} / 月
        </Badge>
      </div>
      <ChangeSet
        aria-label="调整续订价格"
        items={plans.map((p) => ({ ...p, current: prices[p.id] }))}
        onSelect={show}
        onApply={(items, mode) => {
          const next = { ...prices }
          for (const p of items) next[p.id] = mode === 'undo' ? p.before : p.after
          setPrices(next)
          show(items[0].id)
        }}
      />
    </Card>
  )
}
