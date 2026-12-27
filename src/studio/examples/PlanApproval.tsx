import { useState } from 'react'
import { AgentPlan, Card, Button, Checkbox } from '../../lib/Primitives.tsx'
export default function PlanApproval() {
  const [approved, approve] = useState(false)
  const [status, update] = useState('已暂停')
  const [saving, save] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Checkbox disabled={saving} checked={approved} onChange={(e) => approve(e.currentTarget.checked)} />
          负责人已核准
        </label>
        <Button
          disabled={saving}
          variant="secondary"
          onClick={() => update(status === '待处理' ? '已暂停' : '待处理')}
        >
          模拟远端更新
        </Button>
      </div>
      <AgentPlan
        aria-label="合同归档"
        items={[
          {
            id: 'file',
            title: '提交归档清单',
            owner: '归档助手',
            status,
            description: '核对清单中的 8 份合同后，由负责人核准。',
          },
        ]}
        onStatusChange={async (_, next) => {
          save(true)
          await new Promise((resolve) => setTimeout(resolve, 450))
          save(false)
          if (!approved && (next === '已完成' || next === '进行中')) return '请先核准归档清单，再确认更新。'
          update(next)
        }}
      />
    </Card>
  )
}
