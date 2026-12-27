import { useState } from 'react'
import { Luggage, Undo2, Notebook, Camera, Headphones, Shirt } from 'lucide-react'
import { Card, Tag, Button, Progress } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const items = [
  { name: '旅行手账', icon: <Notebook size={15} /> },
  { name: '胶片相机', icon: <Camera size={15} /> },
  { name: '降噪耳机', icon: <Headphones size={15} /> },
  { name: '换洗衣物', icon: <Shirt size={15} /> },
]
export default function PackingTags() {
  const [packed, pack] = useState<string[]>([])
  return (
    <Card style={stack}>
      <div style={row}>
        <Luggage size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>周末出行</strong>
        <Button variant="secondary" disabled={!packed.length} onClick={() => pack(packed.slice(0, -1))}>
          <Undo2 size={15} aria-hidden />
          撤销
        </Button>
      </div>
      <Progress aria-label="装箱进度" value={packed.length} max={items.length} tone="success" />
      <div role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
        {packed.length === items.length
          ? '行李已备齐，可以出发了。'
          : '已装箱 ' + packed.length + ' / ' + items.length + ' 件，点击叉号移除已装箱的物品。'}
      </div>
      <div style={row}>
        {items
          .filter((item) => !packed.includes(item.name))
          .map((item) => (
            <Tag
              key={item.name}
              icon={item.icon}
              tone="info"
              closable
              onClose={() => pack([...packed, item.name])}
            >
              {item.name}
            </Tag>
          ))}
      </div>
    </Card>
  )
}
