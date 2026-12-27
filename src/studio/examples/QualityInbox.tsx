import { useState } from 'react'
import { Card, DataQuality } from '../../lib/Primitives.tsx'

export default function QualityInbox() {
  const [data, setData] = useState({
    columns: ['姓名', '邮箱', '部门'],
    numericColumns: [] as string[],
    rows: [
      ['刘言', 'liu@example.com', ''],
      ['林青', 'lin@', '设计'],
      ['夏远', ' xia@example.com ', '产品'],
      ['黄一', 'huang@example.com', '设计'],
      ['蔡然', 'cai@example.com', '产品'],
    ],
  })
  const [row, setRow] = useState(0)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <DataQuality
        aria-label="通讯录质检"
        data={data}
        rules={[
          { column: '邮箱', format: 'email', required: true },
          { column: '部门', required: true, fill: '待分配' },
        ]}
        onChange={setData}
        onSelect={setRow}
      />
      <span>定位记录 · {data.rows[row].join(' / ')}</span>
    </Card>
  )
}
