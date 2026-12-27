import { useState } from 'react'
import { Button, Card, CronEditor } from '../../lib/Primitives.tsx'

const plans = [
  { label: '每 15 分钟', expression: '*/15 * * * *' },
  { label: '夜间备份', expression: '0,30 1-4 * * *' },
  { label: '周日归档', expression: '0 3 * * 0' },
]
export default function BackupCron() {
  const [rule, change] = useState(plans[1].expression)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <strong>资料库备份</strong>
      <div role="group" aria-label="备份预设" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {plans.map((plan) => (
          <Button
            key={plan.label}
            aria-pressed={rule === plan.expression}
            variant={rule === plan.expression ? 'primary' : 'secondary'}
            onClick={() => change(plan.expression)}
          >
            {plan.label}
          </Button>
        ))}
      </div>
      <CronEditor value={rule} onChange={change} previewCount={5} from={new Date(2026, 8, 5, 23, 45)} />
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        从 2026-09-05 23:45 起预览，可直接修改表达式。
      </span>
    </Card>
  )
}
