import { useState } from 'react'
import { CompareLayout, Button, Bubble, Input } from '../../lib/Primitives.tsx'
const answers = [
  '从工作区设置移除成员，历史文档仍归创建人所有。',
  '先转移资料所有权，再从成员列表移除该成员。',
]
export default function CompareDecision() {
  const [choice, pick] = useState(-1)
  const [reason, explain] = useState('')
  const [result, confirm] = useState('')
  function option(i: number) {
    return (
      <>
        <Bubble content={answers[i]} />
        <Button
          disabled={!!result}
          aria-pressed={choice === i}
          variant={choice === i ? 'primary' : 'secondary'}
          onClick={() => pick(i)}
        >
          选择回答 {i ? 'B' : 'A'}
        </Button>
      </>
    )
  }
  return (
    <CompareLayout
      title="回答偏好"
      header={<strong>成员离开团队时，如何处理其资料？</strong>}
      main={option(0)}
      aside={option(1)}
      footer={
        result ? (
          <div style={{ display: 'grid', gap: 12 }}>
            <span role="status">{result}</span>
            <Button
              variant="secondary"
              onClick={() => {
                confirm('')
                explain('')
                pick(-1)
              }}
            >
              重新评价
            </Button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            <Input
              mode="textarea"
              rows={2}
              aria-label="选择理由"
              placeholder="请填写选择依据"
              value={reason}
              onChange={explain}
            />
            <Button
              disabled={choice < 0 || !reason.trim()}
              onClick={() => confirm('已采纳回答 ' + (choice ? 'B' : 'A') + ' · ' + reason.trim())}
            >
              确认评价
            </Button>
          </div>
        )
      }
    />
  )
}
