import { useState } from 'react'
import { EvalRubric, Button } from '../../lib/Primitives.tsx'
export default function RubricPolicy() {
  const [readOnly, toggle] = useState(false)
  const [score, save] = useState('85')
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Button variant="secondary" onClick={() => toggle(!readOnly)}>
        {readOnly ? '允许评分' : '只读模式'}
      </Button>
      <EvalRubric
        recordId="K-2"
        question="发布需要谁审批？"
        answer="管理员。"
        criteria="审批应由内容主管负责。"
        value={score}
        onScore={
          readOnly
            ? undefined
            : (v) => {
                if (Number(v) > 90) return '审批角色有误，请复核评分。'
                save(v)
              }
        }
      />
    </div>
  )
}
