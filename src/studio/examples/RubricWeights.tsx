import { useState } from 'react'
import { EvalRubric } from '../../lib/Primitives.tsx'
export default function RubricWeights() {
  const [score, save] = useState('60')
  return (
    <EvalRubric
      recordId="H-37"
      question="入馆携带什么材料？"
      answer="带好身份证即可。"
      criteria="需列出预约码与有效身份证件。"
      value={score}
      dimensions={[
        { title: '材料齐全', weight: 3, hint: '两项证件是否齐全' },
        { title: '简洁清晰', weight: 1, hint: '是否一句话说清' },
      ]}
      onScore={save}
    />
  )
}
