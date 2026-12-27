import { useState } from 'react'
import { Card, ModelPicker } from '../../lib/Primitives.tsx'
export default function ModelCapacity() {
  const [active, choose] = useState('paper')
  const items = [
    {
      id: 'paper',
      name: '松墨 · 标准',
      provider: '纸上实验室',
      capabilities: ['文档', '提取'],
      contextTokens: 32768,
      price: '¥2 / 百万输入',
    },
    {
      id: 'ink',
      name: '松墨 · 视觉',
      provider: '纸上实验室',
      capabilities: ['图片', '文档', '提取'],
      contextTokens: 131072,
      price: '¥8 / 百万输入',
      status: 'busy' as const,
    },
    {
      id: 'cloud',
      name: '云舟',
      provider: '西岭',
      capabilities: ['图片', '文档'],
      contextTokens: 64000,
      price: '¥5 / 百万输入',
    },
    {
      id: 'wind',
      name: '风帆',
      provider: '西岭',
      capabilities: ['图片', '提取'],
      contextTokens: 8000,
      price: '¥1 / 百万输入',
      status: 'offline' as const,
    },
  ]
  const left = items.find((m) => m.id === active)!.contextTokens - 42000
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong>虚构模型目录 · 文档任务需 42,000 tokens</strong>
      <ModelPicker items={items} filterable selectedId={active} onSelect={choose} />
      <div role="status">
        {left >= 0 ? '上下文剩余 ' + left : '上下文不足，需减少 ' + Math.abs(left)} tokens
      </div>
    </Card>
  )
}
