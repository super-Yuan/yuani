import { useState } from 'react'
import { Card, BlindVote, Button } from '../../lib/Primitives.tsx'
export default function VoteGuard() {
  const [vote, set] = useState('')
  const [allowed, grant] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Button variant="secondary" onClick={() => grant(!allowed)}>
        {allowed ? '撤回授权' : '允许评审'}
      </Button>
      <BlindVote
        recordId="notice"
        question="怎样查看预约凭证？"
        answerA="在预约记录中查看入馆码。"
        answerB="打开我的预约，选择当天记录即可。"
        value={vote}
        swap
        onVote={(next) => {
          if (!allowed) return '当前无评审权限'
          set(next)
        }}
      />
    </Card>
  )
}
