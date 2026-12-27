import { useState } from 'react'
import { Card, Badge, Button, GenerativeView } from '../../lib/Primitives.tsx'
const sales = {
  columns: ['区域', '客户', '回款'],
  numericColumns: ['回款'],
  rows: [
    ['华南', '木棉', '3400'],
    ['华北', '青城', '2160'],
    ['华南', '芦苇', '1950'],
    ['西南', '长河', '1880'],
    ['华北', '落叶', '2610'],
    ['西南', '海石', '850'],
  ],
}
export default function GeneratedSales() {
  const [index, point] = useState(0)
  const [region, filter] = useState<{ field: string; key: string } | null>(null)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>回款明细</strong>
        <Badge tone="primary">
          {sales.rows[index][1]} · ¥{sales.rows[index][2]}
        </Badge>
        {region && (
          <Button variant="secondary" onClick={() => filter(null)}>
            显示全部区域
          </Button>
        )}
      </div>
      <GenerativeView
        aria-label="区域回款"
        data={sales}
        selected={index}
        onSelect={point}
        groupFilter={region}
        onGroupChange={(next) => {
          filter(next)
          if (next) point(sales.rows.findIndex((row) => row[0] === next.key))
        }}
        blocks={[
          { type: 'metric', title: '回款合计（元）', value: '回款' },
          { type: 'metric', title: '客户数' },
          { type: 'chart', title: '按区域筛选', field: '区域', value: '回款' },
          { type: 'table', title: '客户明细' },
        ]}
      />
    </Card>
  )
}
