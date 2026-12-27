import { useState } from 'react'
import { Card, TokenUsage, ModelPicker } from '../../lib/Primitives.tsx'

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

const models = [
  { id: 'instant', name: '即时助手', context: '4K', capacity: 4096 },
  { id: 'work', name: '分析助手', context: '8K', capacity: 8192 },
  { id: 'long', name: '长文助手', context: '32K', capacity: 32768 },
]
export default function ModelBudget() {
  const [model, pick] = useState('work')
  const current = models.find((item) => item.id === model)!
  const used = 6840
  return (
    <Card style={frame}>
      <strong>选择模型 · 检查上下文窗口</strong>
      <ModelPicker items={models} selectedId={model} onSelect={pick} compare={false} searchable={false} />
      <TokenUsage
        aria-label={current.name + '用量'}
        used={used}
        limit={current.capacity}
        onAction={model === 'long' ? undefined : () => pick('long')}
        actionLabel="切换长文助手"
      />
      <div role="status" style={panel}>
        {used > current.capacity
          ? '当前模型无法容纳该请求，请选择更大的窗口。'
          : '本次请求可用。上限与已用量均取自示例配置。'}
      </div>
    </Card>
  )
}
