import { useState } from 'react'
import { Boxes, Warehouse, RotateCcw } from 'lucide-react'
import { Card, Tree, Button, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const stock = [
  {
    value: 'east',
    label: '东仓',
    children: [
      { value: 'frame', label: '铝合金展架', units: 4, kg: 6 },
      { value: 'poster', label: '海报套筒', units: 12, kg: 3 },
    ],
  },
  {
    value: 'west',
    label: '西仓',
    children: [
      { value: 'lamp', label: '轨道射灯', units: 6, kg: 9 },
      { value: 'plate', label: '导览标牌', units: 8, kg: 4 },
      { value: 'wire', label: '电源线 · 缺货', units: 0, kg: 0, disabled: true },
    ],
  },
]
const items = stock.map((node) => ({
  ...node,
  icon: <Warehouse size={16} />,
  children: node.children.map((part) => ({
    ...part,
    label: part.label + (part.units ? ' · ' + part.units + ' 件' : ''),
  })),
}))
export default function ShipmentTree() {
  const [chosen, set] = useState(['frame', 'plate'])
  const picked = stock.flatMap((node) => node.children).filter((part) => chosen.includes(part.value))
  const total = picked.reduce((n, part) => n + part.units, 0)
  const mass = picked.reduce((n, part) => n + part.kg, 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Boxes size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>巡展备货单</strong>
        <Button variant="secondary" disabled={!picked.length} onClick={() => set([])}>
          <RotateCcw size={15} aria-hidden />
          清空备货
        </Button>
      </div>
      <Tree
        mode="checkable"
        items={items}
        value={chosen}
        onChange={set}
        defaultExpanded={['east', 'west']}
        aria-label="仓库物料"
        searchPlaceholder="按仓库或物料查找"
      />
      <div
        style={{ ...row, padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}
        role="status"
      >
        <Badge tone={total ? 'success' : 'neutral'}>{picked.length} 批</Badge>
        <strong style={{ marginInlineEnd: 'auto' }}>待发 {total} 件</strong>
        <strong>{mass} kg</strong>
      </div>
    </Card>
  )
}
