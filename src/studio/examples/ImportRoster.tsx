import { useState } from 'react'
import { Card, Badge, DataImporter } from '../../lib/Primitives.tsx'

const first = {
  columns: ['工号', '姓名', '团队'],
  rows: [['A001', '周林', '内容组']],
  numericColumns: [] as string[],
}
export default function ImportRoster() {
  const [staff, save] = useState(first)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>成员花名册</strong>
        <Badge tone="primary">已有 {staff.rows.length} 人</Badge>
      </div>
      <DataImporter
        data={staff}
        defaultText={'id,name,team\nA002,梁月,设计组\nA003,余青,研发组'}
        targets={[
          { name: '工号', aliases: ['id'], required: true },
          { name: '姓名', aliases: ['name'], required: true },
          { name: '团队', aliases: ['team'] },
        ]}
        rules={[
          { column: '工号', required: true, unique: true },
          { column: '姓名', required: true },
        ]}
        validate={(next) => {
          if (new Set(next.rows.map((row) => row[0])).size !== next.rows.length)
            return '工号已存在，请返回检查或重新选择文件。'
        }}
        onImport={(next) => save(next)}
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {staff.rows.slice(0, 8).map((row) => (
          <Badge key={row[0]}>
            {row[1]} · {row[2]}
          </Badge>
        ))}
      </div>
    </Card>
  )
}
