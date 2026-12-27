import { useState } from 'react'
import { Card, ReferenceAnswer } from '../../lib/Primitives.tsx'
export default function AnswerLookup() {
  const [visible, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <ReferenceAnswer
        recordId="qa"
        question="开放时间是几点？"
        reference="每天上午九点开放。"
        answer="工作日上午九点开放，周末休息。"
        onDetail={() => toggle(!visible)}
      />
      {visible && <small>参观指南 · 第 4 页 · 馆内开放时间</small>}
    </Card>
  )
}
