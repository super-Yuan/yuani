import { useState } from 'react'
import { Card, MessageActions, type BubbleFeedback } from '../../lib/Primitives.tsx'

const frame = {
  minWidth: 0,
  width: '100%',
  maxWidth: 540,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-3)',
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

const versions = [
  '请在周三 16:00 前确认参会人数，便于预订会议室。',
  '本周三下午四点前，请将参会人数反馈给会务组。谢谢配合。',
]
export default function AnswerActions() {
  const [version, change] = useState(0)
  const [feedback, rate] = useState<BubbleFeedback>(null)
  const [adopted, adopt] = useState('')
  const content = versions[version]
  return (
    <Card style={frame}>
      <strong>会务通知 · 回复建议 {version + 1} / 2</strong>
      <div style={{ lineHeight: 1.7 }}>{content}</div>
      <MessageActions
        content={content}
        feedback={feedback}
        onFeedback={rate}
        onRetry={() => {
          change(version === 0 ? 1 : 0)
          rate(null)
        }}
        items={[
          { id: 'apply', label: adopted === content ? '已采用' : '采用建议', disabled: adopted === content },
        ]}
        onAction={() => adopt(content)}
      />
      <span style={note} role="status">
        {feedback === 'up'
          ? '已记录有帮助'
          : feedback === 'down'
            ? '已记录没帮助，可重新生成'
            : '复制、评价或换一版建议。'}
      </span>
      <div
        style={{
          ...note,
          background: 'var(--yuani-canvas)',
          borderRadius: 'var(--yuani-radius-md)',
          padding: 12,
        }}
      >
        <strong>当前草稿</strong>
        <div>{adopted || '采用后显示在这里。'}</div>
      </div>
    </Card>
  )
}
