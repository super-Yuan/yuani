import { useState } from 'react'
import { Card, Badge, Clarification } from '../../lib/Primitives.tsx'

export default function ClarifyScope() {
  const [choice, change] = useState<string[]>(['week'])
  const [range, save] = useState('')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>生成经营简报</strong>
        <Badge tone="primary">确认统计范围</Badge>
      </div>
      <Clarification
        question="希望查看哪个时间段？"
        value={choice}
        onChange={change}
        options={[
          { id: 'week', label: '最近 7 天', description: '快速了解近期波动' },
          { id: 'month', label: '最近 30 天', description: '对比周度变化' },
          { id: 'year', label: '全年', description: '数据尚未归档', disabled: true },
        ]}
        submitLabel="查看简报"
        onSubmit={(ids) => save(ids[0])}
      />
      <span role="status">
        {range === 'month'
          ? '最近 30 天 · 新增 382 位用户'
          : range === 'week'
            ? '最近 7 天 · 新增 96 位用户'
            : '选择时间范围后查看示例指标。'}
      </span>
    </Card>
  )
}
