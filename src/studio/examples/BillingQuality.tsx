import { useState } from 'react'
import { Card, DataQuality, Button } from '../../lib/Primitives.tsx'

export default function BillingQuality() {
  const initial = {
    columns: ['账单号', '入账日期', '折扣率'],
    numericColumns: ['折扣率'],
    rows: [
      ['B001', '2026/3/15', '105'],
      ['B002', '2026-03-16', '-3'],
      ['B003', '2026年3月18日', '80'],
      ['B004', '2026-03-19', '50'],
    ],
  }
  const [data, setData] = useState(initial)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <DataQuality
        aria-label="账单规范检查"
        data={data}
        rules={[
          { column: '入账日期', format: 'date' },
          { column: '折扣率', min: 0, max: 100 },
        ]}
        onChange={setData}
      />
      <span>折扣率 · {data.rows.map((row) => row[2] + '%').join(' / ')}</span>
      <Button variant="secondary" onClick={() => setData(initial)}>
        还原账单
      </Button>
    </Card>
  )
}
