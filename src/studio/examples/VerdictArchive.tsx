import { useState } from 'react'
import { EvalVerdict, Button } from '../../lib/Primitives.tsx'
export default function VerdictArchive() {
  const [open, toggle] = useState(true)
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Button variant="secondary" onClick={() => toggle(!open)}>
        {open ? '取消选择' : '查看归档记录'}
      </Button>
      <EvalVerdict
        recordId={open ? 'Q-5' : ''}
        question="节假日可以申请退款吗？"
        score={open ? '45' : ''}
        value={open ? '退回' : ''}
        reason="缺少节假日顺延提醒。"
      />
    </div>
  )
}
