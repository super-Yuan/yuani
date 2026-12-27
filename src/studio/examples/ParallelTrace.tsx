import { useState } from 'react'
import { Card, Button, AgentSteps, type AgentStep } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
  width: '100%',
  maxWidth: 590,
  margin: 'auto',
} as const
export default function ParallelTrace() {
  const [selected, focus] = useState('docs')
  const [step, advance] = useState(0)
  const items: AgentStep[] = [
    { id: 'read', title: '解析申请', status: 'done', meta: '126 ms' },
    {
      id: 'policy',
      title: '检索制度',
      status: 'done',
      parallelGroup: '双路检索',
      dependsOn: ['read'],
      meta: '384 ms',
    },
    {
      id: 'docs',
      title: '检索附件',
      status: step === 0 ? 'error' : step === 1 ? 'running' : 'done',
      dependsOn: ['read'],
      parallelGroup: '双路检索',
      error: '附件索引超时，已保留制度检索结果。',
    },
    {
      id: 'merge',
      title: '合并依据',
      status: step < 2 ? 'pending' : step === 2 ? 'running' : 'done',
      dependsOn: ['policy', 'docs'],
    },
  ]
  return (
    <Card style={frame}>
      <AgentSteps
        selectedId={selected}
        onSelect={focus}
        items={items}
        onRetry={(id) => {
          focus(id)
          advance(1)
        }}
      />
      <div role="status">当前步骤 · {items.find((item) => item.id === selected)?.title}</div>
      <Button
        variant="secondary"
        onClick={() => {
          if (!step || step === 3) {
            focus('docs')
            advance(0)
          } else {
            advance(step + 1)
            focus('merge')
          }
        }}
      >
        {step === 0 ? '定位失败步骤' : step === 1 ? '接收附件结果' : step === 2 ? '完成合并' : '模拟检索失败'}
      </Button>
    </Card>
  )
}
