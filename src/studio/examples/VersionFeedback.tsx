import { useState } from 'react'
import { Card, MessageActions } from '../../lib/Primitives.tsx'
export default function VersionFeedback() {
  const [messages, set] = useState(['先提交需求，再选择部门。', '先选择部门，再填写申请理由。'])
  const [index, pick] = useState(1)
  const [note, save] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong>{messages[index]}</strong>
      <MessageActions
        content={messages[index]}
        versions={messages}
        version={index}
        onVersionChange={pick}
        onRetry={() => {
          set([...messages, '先选部门，再填事由，核对无误后提交。'])
          pick(messages.length)
        }}
        onFeedbackDetail={(text) => save('第 ' + (index + 1) + ' 版 · ' + text)}
      />
      {note && <small>反馈记录 · {note}</small>}
    </Card>
  )
}
