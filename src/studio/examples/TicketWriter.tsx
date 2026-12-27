import { useState } from 'react'
import { AiWriter, Badge, Button, Input } from '../../lib/Primitives.tsx'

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

const ticket = '财务反馈移动端无法下载对账单。客服已复现问题。研发已修正文件权限。请周五回访并确认下载结果。'

export default function TicketWriter() {
  const [draft, fill] = useState('')
  const [saved, commit] = useState('')
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>工单 #FT-207 · 权限异常</strong>
        <Badge tone={saved ? 'success' : 'warning'}>{saved ? '已记录摘要' : '待交接'}</Badge>
      </div>
      <AiWriter readOnly value={ticket} onApply={fill} />
      <label className="yuani-field">
        交接摘要
        <Input mode="textarea" value={draft} onChange={fill} placeholder="采用建议后仍可修改" />
      </label>
      <div style={row}>
        <Button disabled={!draft.trim() || saved === draft} onClick={() => commit(draft)}>
          记录摘要
        </Button>
        <Button variant="secondary" disabled={saved === draft} onClick={() => fill(saved)}>
          撤销编辑
        </Button>
      </div>
      <div style={panel} role="status">
        {saved ? '当前交接记录 · ' + saved : '仅更新这条示例工单。'}
      </div>
    </div>
  )
}
