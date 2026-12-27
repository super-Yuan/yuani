import { useState } from 'react'
import { Card, BlindVote, Button } from '../../lib/Primitives.tsx'
export default function VoteRound() {
  const [vote, set] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <BlindVote
        recordId="notice"
        question="怎样查看预约凭证？"
        answerA="在预约记录中查看入馆码。"
        answerB="打开我的预约，选择当天记录即可。"
        value={vote}
        onVote={set}
      />
      {vote && <Button onClick={() => set('')}>重新体验</Button>}
    </Card>
  )
}
