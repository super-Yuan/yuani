import { useState } from 'react'
import { Card, DataQuality, Button } from '../../lib/Primitives.tsx'

export default function DuplicateReview() {
  const [data, setData] = useState({
    columns: ['物料编号', '物料', '库存'],
    numericColumns: ['库存'],
    rows: [
      ['M-100', '雨伞', '12'],
      ['M-100', '雨伞', '12'],
      ['M-205', '水杯', '18'],
      ['M-205', '餐盒', '8'],
    ],
  })
  const [locked, setLocked] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <Button variant="secondary" onClick={() => setLocked(!locked)}>
        {locked ? '允许移除整行重复项' : '保持原始行数'}
      </Button>
      <DataQuality
        aria-label="库存重复检查"
        data={data}
        rules={[{ column: '物料编号', unique: true, required: true }]}
        preserveRows={locked}
        onChange={setData}
      />
      <span>当前库存记录 · {data.rows.length} 条</span>
    </Card>
  )
}
