import { useState } from 'react'
import { Truck } from 'lucide-react'
import { Card, InlineEdit, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const initial = '抵达前请先电话联系。\n展品请从南侧卸货区送入。'
export default function DeliveryMemo() {
  const [saved, set] = useState(initial)
  const [revision, reset] = useState(0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Truck size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>展品交付单</strong>
        <Button
          variant="secondary"
          onClick={() => {
            reset(revision + 1)
            set(initial)
          }}
        >
          恢复原文
        </Button>
      </div>
      <strong>送货备注</strong>
      <InlineEdit
        key={revision}
        multiline
        rows={4}
        required
        maxLength={100}
        aria-label="送货备注"
        defaultValue={initial}
        onChange={set}
      />
      <div
        style={{ ...stack, padding: 14, borderRadius: 10, gap: 6, background: 'var(--yuani-canvas)' }}
      >
        <small style={{ color: 'var(--yuani-muted)' }}>司机端预览</small>
        <span role="status" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {saved}
        </span>
      </div>
    </Card>
  )
}
