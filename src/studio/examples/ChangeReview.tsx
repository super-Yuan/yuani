import { useState } from 'react'
import { Card, Badge, ChangeSet, Checkbox } from '../../lib/Primitives.tsx'
const fields = ['售前', '交付', '值班', '财务', '运维', '采购', '设计']
const changes = fields.map((label, i) => ({
  id: 'r' + i,
  label,
  field: '提醒时间',
  before: '09:30',
  after: '08:45',
  reason: '将提醒移到早会前 15 分钟。',
}))
export default function ChangeReview() {
  const [confirmed, confirm] = useState(false)
  const [rejected, log] = useState<string[]>([])
  const [times, update] = useState<Record<string, string>>({})
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Checkbox checked={confirmed} onChange={(e) => confirm(e.currentTarget.checked)} />
          已确认排班
        </label>
        <Badge>已拒绝 {rejected.length} 项</Badge>
      </div>
      <ChangeSet
        aria-label="批量调整提醒"
        items={changes.map((c) => ({ ...c, current: times[c.id] ?? c.before }))}
        onReject={(ids) => log([...rejected, ...ids])}
        onApply={(items, mode) => {
          if (mode === 'apply' && !confirmed) return '请先确认排班，当前记录未修改。'
          update({
            ...times,
            ...Object.fromEntries(items.map((c) => [c.id, mode === 'apply' ? c.after : c.before])),
          })
        }}
      />
    </Card>
  )
}
