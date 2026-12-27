import { useState } from 'react'
import { Badge, Card, Conversations, Sender } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-4)',
  width: '100%',
  maxWidth: 510,
  margin: 'auto',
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
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  padding: 'var(--yuani-space-4)',
  lineHeight: 1.65,
  overflowWrap: 'anywhere',
} as const

const initial = [
  { id: '1', title: '活动邀请', text: '邀请设计同事参加周五的作品分享会', draft: '' },
  { id: '2', title: '新人手册', text: '', draft: '整理一份适合新成员的入职指南' },
]
export default function DraftConversations() {
  const [sessions, save] = useState(initial)
  const [id, select] = useState('2')
  const active = sessions.find((item) => item.id === id) ?? sessions[0]
  function create() {
    const next = String(sessions.length + 1)
    save([{ id: next, title: '新会话 ' + next, text: '', draft: '' }, ...sessions])
    select(next)
  }
  function edit(draft: string) {
    save((rows) => rows.map((item) => (item.id === id ? { ...item, draft } : item)))
  }
  function submit(text: string) {
    save((rows) =>
      rows.map((item) => (item.id === id ? { ...item, text, title: text.slice(0, 14), draft: '' } : item)),
    )
  }
  const items = sessions.map((item) => ({
    id: item.id,
    title: item.title,
    summary: item.draft ? '草稿 · ' + item.draft : item.text || '等待输入',
  }))
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>写作会话</strong>
        <Badge tone="info">本页暂存</Badge>
      </div>
      <Conversations items={items} selectedId={id} onSelect={select} onNew={create} />
      <div style={panel}>
        <strong>{active.title}</strong>
        <span>{active.text ? '上次提交 · ' + active.text : '切换会话时，未提交的内容会留在当前会话。'}</span>
      </div>
      <Sender
        value={active.draft}
        onValueChange={edit}
        onSend={submit}
        clearOnSend={false}
        aria-label="编辑会话草稿"
        maxLength={180}
        placeholder="写下需要整理的内容…"
        sendLabel="提交草稿"
      />
    </Card>
  )
}
