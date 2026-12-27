import { useState } from 'react'
import { Button, Card, CronEditor } from '../../lib/Primitives.tsx'

const presets = [
  ['每月 31 日', '0 10 31 * *'],
  ['闰日', '0 10 29 2 *'],
  ['无效日期', '0 10 31 2 *'],
]
export default function BillingCron() {
  const [rule, change] = useState(presets[0][1])
  const [year, choose] = useState(2027)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>对账周期</strong>
        <label>
          起始年{' '}
          <select
            className="yuani-input"
            value={year}
            onChange={(e) => choose(Number(e.currentTarget.value))}
          >
            {[2027, 2028, 2029].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {presets.map(([label, text]) => (
          <Button
            key={label}
            variant={rule === text ? 'primary' : 'secondary'}
            aria-pressed={rule === text}
            onClick={() => change(text)}
          >
            {label}
          </Button>
        ))}
      </div>
      <CronEditor value={rule} from={new Date(year, 0, 1)} onChange={change} />
    </Card>
  )
}
