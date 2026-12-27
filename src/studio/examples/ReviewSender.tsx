import { useState } from 'react'
import { Badge, Button, Card, Sender } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
}
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const panel = {
  padding: 'var(--yuani-space-3)',
  borderRadius: 'var(--yuani-radius-md)',
  background: 'var(--yuani-canvas)',
  lineHeight: 1.75,
  overflowWrap: 'anywhere',
} as const
const original = '为新成员撰写入职指南，包含第一周的任务。'
export default function ReviewSender() {
  const [versions, store] = useState([original])
  const [draft, edit] = useState(original + '\n以导师的口吻，分成三个小节。')
  const [index, view] = useState(0)
  const changed = draft.trim() !== versions[versions.length - 1]
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>写作指令修订</strong>
        <Badge tone={changed ? 'warning' : 'success'}>{changed ? '有修改' : '已提交'}</Badge>
      </div>
      <Sender
        value={draft}
        onValueChange={edit}
        maxLength={360}
        clearOnSend={false}
        submitKey="mod-enter"
        sendLabel="提交版本"
        onSend={(value) => {
          if (!changed) return
          store([...versions, value])
          view(versions.length)
        }}
      />
      <div style={{ ...panel, display: 'grid', gap: 12 }}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>
            版本 {index + 1} / {versions.length}
          </strong>
          <Button variant="secondary" disabled={!index} onClick={() => view(index - 1)}>
            上一版
          </Button>
          <Button
            variant="secondary"
            disabled={index === versions.length - 1}
            onClick={() => view(index + 1)}
          >
            下一版
          </Button>
        </div>
        <div role="status" style={{ whiteSpace: 'pre-wrap' }}>
          {versions[index]}
        </div>
        <Button
          variant="secondary"
          disabled={draft === versions[index]}
          onClick={() => edit(versions[index])}
        >
          恢复到输入框
        </Button>
      </div>
    </Card>
  )
}
