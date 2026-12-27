import { useState } from 'react'
import { Card, Badge, AiSuggestion } from '../../lib/Primitives.tsx'

export default function SuggestionAsync() {
  const [calls, count] = useState(0)
  const [failed, mark] = useState(false)
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>跟进纪要</strong>
        <Badge tone="primary">本地模拟</Badge>
      </div>
      <AiSuggestion
        aria-label="跟进纪要"
        defaultValue="下次沟通"
        debounce={350}
        onRequest={async (text, signal) => {
          if (!text.trim() || text.endsWith('。')) return []
          count((n) => n + 1)
          await new Promise((done) => setTimeout(done, 500))
          signal.throwIfAborted()
          if (text === '重试' && !failed) {
            mark(true)
            throw Error()
          }
          return [text + '，确认预算与交付时间。', text + '，同步试用反馈。']
        }}
      />
      <span role="status">已请求 {calls} 次。连续输入后停顿 350 毫秒才请求建议，句号结束补全。</span>
    </Card>
  )
}
