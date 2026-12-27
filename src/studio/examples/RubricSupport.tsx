import { useState } from 'react'
import { EvalRubric } from '../../lib/Primitives.tsx'
export default function RubricSupport() {
  const [score, save] = useState('')
  return (
    <EvalRubric
      recordId="S-8"
      question="退票多久能到账？"
      answer="退款将于三个工作日内原路返还。"
      criteria="应说明原支付渠道和三个工作日的到账时效。"
      value={score}
      onScore={save}
    />
  )
}
