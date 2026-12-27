import { useState } from 'react'
import { Card, ContextPicker, TokenUsage, Button } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 530,
  margin: 'auto',
  minWidth: 0,
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--yuani-space-2)' } as const

const items = [
  { id: 'overview', title: '季度进展摘要', tokens: 480 },
  { id: 'minutes', title: '会议原文', tokens: 1240 },
  { id: 'notes', title: '负责人批注', tokens: 340 },
  { id: 'historical', title: '历年对比资料', tokens: 2600 },
]
export default function ContextBudget() {
  const [ids, set] = useState(['overview', 'minutes'])
  const [large, expand] = useState(false)
  const budget = large ? 4096 : 2048
  const used = items.reduce((sum, item) => sum + (ids.includes(item.id) ? item.tokens : 0), 0)
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>资料额度 · {large ? '长文' : '标准'}</strong>
        <Button variant="secondary" onClick={() => expand(!large)}>
          {large ? '切换标准' : '扩展额度'}
        </Button>
      </div>
      <TokenUsage input={used} limit={budget} />
      <ContextPicker items={items} selectedIds={ids} onChange={set} maxTokens={budget} searchable={false} />
      <small style={{ color: 'var(--yuani-muted)' }} role="status">
        {used > budget
          ? '当前资料超出额度，请移除部分资料，或切换到长文模式。'
          : '用量取自示例记录。切换额度会保留当前选择。'}
      </small>
    </Card>
  )
}
