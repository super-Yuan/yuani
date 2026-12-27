import { useState } from 'react'
import { ErrorLabels, Button } from '../../lib/Primitives.tsx'
export default function LabelQueue() {
  const [index, move] = useState(0)
  const [tags, save] = useState(['格式错误', ''])
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Button variant="secondary" onClick={() => move(1 - index)}>
        切换样本 · {index + 1} / 2
      </Button>
      <ErrorLabels
        recordId={'S' + index}
        question="如何联系人工客服？"
        answer={index ? '' : '人工客服在线。'}
        value={tags[index]}
        onLabel={(v) => save(tags.map((old, i) => (i === index ? v : old)))}
      />
    </div>
  )
}
