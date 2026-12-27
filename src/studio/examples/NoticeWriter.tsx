import { useState } from 'react'
import { AiWriter, Badge, Button } from '../../lib/Primitives.tsx'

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

const original =
  '下周一 10:00  开始升级，，请先保存手头的文档。我们已经已经为大家开启自动备份。请请提前安排工作。。'
export default function NoticeWriter() {
  const [draft, edit] = useState(original)
  const [saved, save] = useState(original)
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>站内公告 · 系统升级</strong>
        <Badge tone={saved === draft ? 'neutral' : 'warning'}>{saved === draft ? '已保存' : '有改动'}</Badge>
      </div>
      <AiWriter value={draft} onValueChange={edit} defaultMode="polish" />
      <div style={row}>
        <Button disabled={!draft.trim() || draft === saved} onClick={() => save(draft)}>
          保存草稿
        </Button>
        <Button variant="secondary" disabled={draft === original} onClick={() => edit(original)}>
          恢复原文
        </Button>
      </div>
      <div style={panel} role="status">
        <strong>已保存的公告</strong>
        {saved}
      </div>
    </div>
  )
}
