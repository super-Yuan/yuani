import { useState } from 'react'
import { HumanHandoff } from '../../lib/Primitives.tsx'
export default function HandoffRetry() {
  const [status, update] = useState('待处理')
  const [attempt, count] = useState(0)
  async function save(next: string) {
    count((n) => n + 1)
    await new Promise((resolve) => setTimeout(resolve, 720))
    if (attempt === 0) throw new Error('模拟超时')
    update(next)
  }
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <HumanHandoff title="核对重复开票申请" owner="财务值班组" status={status} onChange={save} />
      <div role="status">本地演示 · 第一次提交模拟超时 · 已提交 {attempt} 次</div>
    </div>
  )
}
