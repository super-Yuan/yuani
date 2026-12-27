import { useState } from 'react'
import { Card, Button, Dropdown } from '../../lib/Primitives.tsx'

export default function NestedActions() {
  const [format, setFormat] = useState('')
  return (
    <Card
      style={{
        display: 'flex',
        gap: 16,
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      <Dropdown
        searchable
        items={[
          {
            value: 'export',
            label: '导出',
            children: [
              {
                value: 'sheet',
                label: '电子表格',
                children: [
                  { value: 'CSV', label: 'CSV' },
                  { value: 'XLSX', label: 'XLSX' },
                ],
              },
              { value: 'PDF', label: 'PDF 文档' },
            ],
          },
          { value: 'PNG', label: '生成 PNG 快照' },
        ]}
        onSelect={setFormat}
      >
        <Button>选择导出格式</Button>
      </Dropdown>
      <span>{format ? '已选择 ' + format : '支持按名称搜索'}</span>
    </Card>
  )
}
