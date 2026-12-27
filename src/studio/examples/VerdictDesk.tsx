import { useState } from 'react'
import { EvalVerdict } from '../../lib/Primitives.tsx'
export default function VerdictDesk() {
  const [review, set] = useState({ value: '待验收', reason: '' })
  return (
    <EvalVerdict
      recordId="V-41"
      question="怎样重置账户密码？"
      score="92"
      value={review.value}
      reason={review.reason}
      onDecide={(value, reason) => set({ value, reason })}
    />
  )
}
