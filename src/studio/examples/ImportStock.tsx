import { useState } from 'react'
import { Card, DataImporter, Badge } from '../../lib/Primitives.tsx'
const initial = { columns: ['物料', '库存'], rows: [['纸箱', '20']], numericColumns: ['库存'] }
export default function ImportStock() {
  const [items, save] = useState(initial)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>耗材盘点</strong>
        <Badge tone="primary">当前库存 {items.rows.reduce((n, row) => n + Number(row[1]), 0)} 件</Badge>
      </div>
      <DataImporter
        data={items}
        allowReplace
        defaultText={'物料\t库存\n封箱胶带\t12\n气泡膜\t-4\n标签纸\t40'}
        rules={[
          { column: '物料', required: true },
          { column: '库存', format: 'number', min: 0, required: true },
        ]}
        onImport={(next) => save(next)}
      />
    </Card>
  )
}
