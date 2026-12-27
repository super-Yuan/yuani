import { useState } from 'react'
import { Extraction, Segmented } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 520,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const note = {
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.65,
  color: 'var(--yuani-muted)',
  overflowWrap: 'anywhere',
} as const
const inbox = {
  网络报修: '问题：访客网络无法连接，地点：北楼 302，联系人：许宁，级别：高',
  缺少联系人: '问题：屏幕无法投影，地点：会议室 A，级别：普通',
}
const fields = [
  { key: 'subject', label: '工单标题', aliases: ['问题'], required: true },
  { key: 'owner', label: '报修人', aliases: ['联系人'], required: true },
  { key: 'room', label: '位置', aliases: ['地点'] },
  { key: 'rank', label: '优先级', aliases: ['级别'] },
]
export default function TicketExtraction() {
  const [source, select] = useState('网络报修')
  const [draft, save] = useState<Record<string, string>>()
  return (
    <div style={frame}>
      <Segmented
        aria-label="报修来信"
        block
        options={Object.keys(inbox)}
        value={source}
        onChange={(key) => {
          select(key)
          save(undefined)
        }}
      />
      <Extraction
        text={inbox[source as keyof typeof inbox]}
        fields={fields}
        confirmLabel="生成工单草稿"
        onConfirm={save}
      />
      <div style={note} role="status">
        {draft
          ? '工单草稿 · ' + [draft.subject, draft.owner, draft.room, draft.rank].filter(Boolean).join(' / ')
          : '请核对报修人和地点，确认后仅在本页生成草稿。'}
      </div>
    </div>
  )
}
