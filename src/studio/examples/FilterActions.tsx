import { useState } from 'react'
import { Card, Button, Dropdown } from '../../lib/Primitives.tsx'

export default function FilterActions() {
  const [values, setValues] = useState(['进行中'])
  const rows = ['待处理', '进行中', '已完成'].map((label, i) => ({
    value: label,
    label,
    count: [8, 16, 23][i],
  }))
  return (
    <Card style={{ display: 'grid', gap: 12 }}>
      <Dropdown multiple searchable items={rows} selectedValues={values} onValuesChange={setValues}>
        <Button>任务状态 · {values.length || '全部'}</Button>
      </Dropdown>
      {rows
        .filter((row) => !values.length || values.includes(row.value))
        .map((row) => (
          <span key={row.value}>
            {row.label} · {row.count} 项
          </span>
        ))}
    </Card>
  )
}
