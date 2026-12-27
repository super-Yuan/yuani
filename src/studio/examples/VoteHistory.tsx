import { useState } from 'react'
import { Card, BlindVote, Button } from '../../lib/Primitives.tsx'
export default function VoteHistory() {
  const [missing, toggle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <BlindVote
        question="如何取票？"
        recordId={missing ? 'b' : 'a'}
        value={missing ? '' : 'A'}
        answerA="凭预约码入场。"
        answerB={missing ? '' : '到服务台取票。'}
      />
      <Button onClick={() => toggle(!missing)}>切换记录</Button>
    </Card>
  )
}
