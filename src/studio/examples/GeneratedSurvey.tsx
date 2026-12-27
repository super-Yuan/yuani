import { useState } from 'react'
import { Card, Badge, GenerativeView, Button } from '../../lib/Primitives.tsx'
const survey = {
  columns: ['来源', '评分'],
  numericColumns: ['评分'],
  rows: [
    ['线上', '4'],
    ['线下', '5'],
    ['线上', '3'],
  ],
}
export default function GeneratedSurvey() {
  const [strict, custom] = useState(false)
  const [rows, fill] = useState(survey.rows)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Badge tone="primary">问卷数据</Badge>
        <Button variant="secondary" onClick={() => custom(!strict)}>
          {strict ? '恢复自动布局' : '模拟未知字段'}
        </Button>
        <Button variant="secondary" onClick={() => fill(rows.length ? [] : survey.rows)}>
          {rows.length ? '清空问卷' : '载入问卷'}
        </Button>
      </div>
      <GenerativeView
        aria-label="问卷反馈"
        data={{ ...survey, rows }}
        blocks={strict ? [{ type: 'table', title: '问卷样本', columns: ['来源', '内部备注'] }] : undefined}
      />
    </Card>
  )
}
