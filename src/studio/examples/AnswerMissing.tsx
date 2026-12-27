import { useState } from 'react'
import { Card, ReferenceAnswer, Button } from '../../lib/Primitives.tsx'
export default function AnswerMissing() {
  const [visible, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <ReferenceAnswer
        recordId="qa"
        question="开放时间是几点？"
        reference="每天上午九点开放。"
        answer={visible ? '每天上午九点开放。' : ''}
      />
      <Button onClick={() => toggle(!visible)}>{visible ? '清除回答' : '恢复回答'}</Button>
    </Card>
  )
}
