import { useState } from 'react'
import { ErrorLabels } from '../../lib/Primitives.tsx'
export default function LabelFact() {
  const [tags, set] = useState('超出承诺范围、事实错误')
  return (
    <ErrorLabels
      recordId="A3"
      question="多久发货？"
      answer="所有商品今天可发货。"
      value={tags}
      onLabel={set}
    />
  )
}
