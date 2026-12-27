import { useState } from 'react'
import { Card, Badge, Clarification } from '../../lib/Primitives.tsx'

export default function ClarifyCustom() {
  const [extra, write] = useState('')
  const [answer, save] = useState('')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>澄清写作要求</strong>
        <Badge tone="primary">可自由补充</Badge>
      </div>
      <Clarification
        question="通知要用什么语气？"
        allowCustom
        customValue={extra}
        onCustomChange={write}
        options={[
          { id: '正式', label: '正式', description: '用于公开公告', icon: 'write' },
          { id: '轻松', label: '轻松', description: '用于团队群聊', icon: 'sparkles' },
        ]}
        submitLabel="确认要求"
        onSubmit={(ids, note) => save([...ids, note].filter(Boolean).join(' · '))}
      />
      <span role="status">{answer ? '写作要求 · ' + answer : '也可以仅填写补充说明，按 Enter 提交。'}</span>
    </Card>
  )
}
