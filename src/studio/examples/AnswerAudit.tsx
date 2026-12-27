import { useState } from 'react'
import { Card, ReferenceAnswer, Button } from '../../lib/Primitives.tsx'
export default function AnswerAudit() {
  const [updated, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <ReferenceAnswer
        recordId="qa"
        question="开放时间是几点？"
        reference="每天上午九点开放。"
        answer={updated ? '每天上午九点开放。' : '每天上午十点开放。'}
      />
      <Button onClick={() => toggle(!updated)}>切换版本</Button>
    </Card>
  )
}
