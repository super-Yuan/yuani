import { useState } from 'react'
import { Card, TokenUsage, Button } from '../../lib/Primitives.tsx'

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
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  padding: 'var(--yuani-space-3)',
  lineHeight: 1.75,
  borderRadius: 'var(--yuani-radius-md)',
} as const
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--yuani-space-2)' } as const

const calls = [
  { name: '会话摘要', input: 1280, output: 320, cached: 600, cost: 0.0024 },
  { name: '工单分类', input: 420, output: 78, cached: 0, cost: 0.0009 },
  { name: '文档问答', input: 2730, output: 316, cached: 800, cost: 0.0082 },
]
export default function UsageBreakdown() {
  const [i, select] = useState(0)
  const [open, change] = useState(true)
  const item = calls[i]
  return (
    <Card style={frame}>
      <strong>调用账单 · 按请求查看</strong>
      <div style={row}>
        {calls.map((entry, index) => (
          <Button
            variant={i === index ? 'primary' : 'secondary'}
            key={entry.name}
            aria-pressed={i === index}
            onClick={() => select(index)}
          >
            {entry.name}
          </Button>
        ))}
      </div>
      <TokenUsage
        input={item.input}
        output={item.output}
        used={item.input + item.output + item.cached}
        cost={item.cost}
        expanded={open}
        onExpandedChange={change}
      />
      <div style={panel}>
        <span>本例将命中的缓存单独计入「其他」，仅展示服务端返回的示例费用。</span>
        <Button variant="secondary" onClick={() => change(!open)}>
          {open ? '收起明细' : '展开明细'}
        </Button>
      </div>
    </Card>
  )
}
