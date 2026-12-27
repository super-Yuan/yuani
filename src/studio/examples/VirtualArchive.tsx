import { useState } from 'react'
import { Card, Tree } from '../../lib/Primitives.tsx'

export default function VirtualArchive() {
  const [items] = useState(() =>
    Array.from({ length: 10000 }, (_, i) => ({
      value: String(i + 1),
      label: '项目归档 · ' + String(i + 1).padStart(5, '0'),
    })),
  )
  const [value, setValue] = useState('1')
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>归档中心 · 共 {items.length} 条</strong>
      <Tree aria-label="归档记录" items={items} virtual height={240} value={value} onChange={setValue} />
      <span>当前编号 · {value}</span>
    </Card>
  )
}
