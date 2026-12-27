import { useState } from 'react'
import { Card, Button, TokenUsage } from '../../lib/Primitives.tsx'
export default function UsageCache() {
  const [step, set] = useState(0)
  const [hit, change] = useState(true)
  const [billing, settle] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong>客服复盘 · 模拟流式账单</strong>
      <TokenUsage
        input={12000}
        output={[500, 3400, 6100][step]}
        cachedInput={hit ? 10000 : 0}
        limit={24000}
        budget={0.1}
        rates={{ input: 4, cachedInput: 1, output: 14 }}
        live={step < 2}
        cost={billing ? 0.105 : undefined}
        defaultExpanded
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button disabled={billing} onClick={() => set((step + 1) % 3)}>
          {step === 2 ? '重置响应' : '接收下一段'}
        </Button>
        <Button variant="secondary" disabled={billing} onClick={() => change(!hit)}>
          {hit ? '模拟未命中' : '恢复缓存'}
        </Button>
        <Button variant="secondary" disabled={step < 2} onClick={() => settle(!billing)}>
          {billing ? '查看估算' : '核对账单'}
        </Button>
      </div>
    </Card>
  )
}
