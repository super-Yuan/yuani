import { useState } from 'react'
import { HumanHandoff } from '../../lib/Primitives.tsx'
export default function HandoffDesk() {
  const [status, update] = useState('进行中')
  const [notes, append] = useState<string[]>([])
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <HumanHandoff
        title="客户申请变更收货地址"
        taskId="CS-618"
        agent="物流助手"
        owner="林柚"
        status={status}
        onChange={(next, reason) => {
          update(next)
          append((list) => [(next === '已接管' ? '林柚接管' : '交回 AI') + ' · ' + reason, ...list])
        }}
      />
      <div aria-live="polite" style={{ display: 'grid', gap: 8, overflowWrap: 'anywhere' }}>
        <strong>交接记录 · {notes.length}</strong>
        {notes.slice(0, 3).map((note, i) => (
          <span key={notes.length - i}>{note}</span>
        ))}
      </div>
    </div>
  )
}
