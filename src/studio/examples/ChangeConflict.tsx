import { useState } from 'react'
import { Card, Badge, ChangeSet, Button } from '../../lib/Primitives.tsx'
const request = {
  id: 'C-58',
  label: '北区门店',
  field: '安全库存',
  before: '40',
  after: '60',
  reason: '最近两周出库量增加，建议上调预警线。',
}
export default function ChangeConflict() {
  const [amount, write] = useState('52')
  const [baseline, rebase] = useState(request.before)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>仓库同步</strong>
        <Badge tone="primary">库存线 {amount} 件</Badge>
        <Button
          variant="secondary"
          onClick={() => rebase(amount)}
          disabled={baseline === amount || amount === request.after}
        >
          核对后以当前值为准
        </Button>
        <Button variant="secondary" onClick={() => write(String(Number(amount) + 1))}>
          模拟远端更新
        </Button>
      </div>
      <ChangeSet
        items={[{ ...request, before: baseline, current: amount }]}
        onApply={([item], mode) => write(mode === 'undo' ? item.before : item.after)}
      />
    </Card>
  )
}
