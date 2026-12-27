import { useState } from 'react'
import { Button, Input, TextDiff } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 570,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--yuani-space-4)',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 6,
  padding: 'var(--yuani-space-3)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  color: 'var(--yuani-text)',
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.7,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const

const before = '您好，已收到申请，请等待通知。'
const proposal = '林女士您好，已收到您的开票申请。我们将在 2 个工作日内通过邮件告知进度。'
export default function ReplyDiff() {
  const [draft, edit] = useState(proposal)
  const [reply, save] = useState('')
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>发票申请 · 回复核对</strong>
        <Button variant="secondary" disabled={proposal === draft} onClick={() => edit(proposal)}>
          恢复建议
        </Button>
      </div>
      <label className="yuani-field">
        修改回复建议
        <Input mode="textarea" value={draft} onChange={edit} />
      </label>
      <TextDiff
        view="inline"
        before={before}
        after={draft}
        disabled={!draft.trim()}
        onAccept={save}
        onReject={() => save(before)}
      />
      <div style={panel} role="status">
        <strong>待发送草稿</strong>
        {reply || '确认后更新草稿，不会发送邮件。'}
      </div>
    </div>
  )
}
