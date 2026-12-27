import { useState } from 'react'
import { Card, Badge, AiSuggestion, Button } from '../../lib/Primitives.tsx'

export default function SuggestionCycle() {
  const [text, write] = useState('明天')
  const [state, setState] = useState('按 Alt + ↑ 或 ↓ 切换候选。')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>会议邀请</strong>
        <Badge tone="primary">3 个候选</Badge>
      </div>
      <AiSuggestion
        aria-label="邀请文案"
        value={text}
        onChange={write}
        suggestions={[
          '明天上午十点在一号会议室开项目例会。',
          '明天下午两点线上评审设计稿。',
          '明天见面聊聊下一季度的规划吧。',
        ]}
        onDismiss={() => setState('已忽略，可恢复或继续输入。')}
        onAccept={() => setState('已采纳，可继续编辑。')}
      />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ flex: '1 1 160px' }} role="status">
          {state}
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            write('明天')
            setState('按 Alt + ↑ 或 ↓ 切换候选。')
          }}
        >
          重写
        </Button>
      </div>
    </Card>
  )
}
