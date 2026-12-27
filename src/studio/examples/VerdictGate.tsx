import { useState } from 'react'
import { EvalVerdict, EvalRubric } from '../../lib/Primitives.tsx'
export default function VerdictGate() {
  const [score, save] = useState('')
  const [review, set] = useState({ value: '待验收', reason: '' })
  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))',
        alignItems: 'start',
      }}
    >
      <EvalRubric
        recordId="R5"
        question="展馆几点开门？"
        answer="每周二至周日 9 点开门。"
        criteria="周一闭馆，其余日期 9 点开放。"
        value={score}
        onScore={save}
      />
      <EvalVerdict
        recordId="R5"
        question="展馆几点开门？"
        score={score}
        value={review.value}
        reason={review.reason}
        onDecide={(value, reason) => {
          if (value === '通过' && Number(score) < 80) return '此项目要求至少 80 分。'
          set({ value, reason })
        }}
      />
    </div>
  )
}
