import { useState } from 'react'
import { Card, PromptTemplate, Sender } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  minWidth: 0,
  gap: 16,
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

export default function ServicePrompt() {
  const [draft, write] = useState('')
  const [saved, save] = useState('')
  return (
    <Card style={frame}>
      <strong>客服助手 · 回访消息</strong>
      <PromptTemplate
        defaultTemplate="向 {{客户}} 介绍 {{产品}} 的试用进度。提醒 {{客户}} 在 {{期限}} 前确认是否续用。"
        defaultValues={{ 客户: '陈经理', 产品: '团队协同版', 期限: '下周三' }}
        applyLabel="填入草稿"
        onApply={write}
      />
      <Sender
        aria-label="回访草稿"
        value={draft}
        onValueChange={write}
        onSend={save}
        sendLabel="暂存"
        placeholder="应用提示词后可继续修改"
        caption="按 Enter 暂存到本页"
      />
      <span role="status" style={note}>
        {saved ? '已暂存 · ' + saved : '仅在当前页面编辑，不会发送给客户。'}
      </span>
    </Card>
  )
}
