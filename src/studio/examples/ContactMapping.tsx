import { useState } from 'react'
import { Card, FieldMapper } from '../../lib/Primitives.tsx'

export default function ContactMapping() {
  const [sample, setSample] = useState('')
  const data = {
    columns: ['contact_name', '电子邮箱', '城市'],
    numericColumns: [],
    rows: [
      ['陈澄', 'chen@example.com', '深圳'],
      ['冯夏', 'xia@example.com', '苏州'],
      ['周唯', 'wei@example.com', '成都'],
    ],
  }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <FieldMapper
        aria-label="客户资料映射"
        data={data}
        targets={[
          { name: '联系人', required: true },
          { name: '邮箱', required: true },
          { name: '所在区域', required: true },
        ]}
        onApply={(next) => {
          setSample(next.rows[0].join(' · '))
        }}
      />
      {sample && <span>首条客户记录 · {sample}</span>}
    </Card>
  )
}
