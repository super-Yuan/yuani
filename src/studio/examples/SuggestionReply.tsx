import { useState } from 'react'
import { Card, Badge, AiSuggestion, Button } from '../../lib/Primitives.tsx'

export default function SuggestionReply() {
  const [draft, write] = useState('您好，')
  const [sent, save] = useState('')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>客服回复</strong>
        <Badge tone="primary">{draft.length} / 80</Badge>
      </div>
      <AiSuggestion
        aria-label="客服回复"
        value={draft}
        onChange={write}
        maxLength={80}
        suggestions={['您好，已为您登记问题，今天 18 点前会有专人与您联系。']}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ flex: '1 1 160px' }} role="status">
          {sent ? '最近发送 · ' + sent : '按 Tab 接受灰色内容，也可以直接改写。'}
        </span>
        <Button
          disabled={!draft.trim()}
          onClick={() => {
            save(draft)
            write('')
          }}
        >
          模拟发送
        </Button>
      </div>
    </Card>
  )
}
