import { useState } from 'react'
import { Package, Plus } from 'lucide-react'
import { CommandPalette, Button, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  gap: 8,
  background: 'var(--yuani-canvas)',
  padding: 16,
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

const stock = [
  ['A12', '牛皮纸袋', '包装'],
  ['A16', '白色信封', '包装'],
  ['B21', '黑色签字笔', '文具'],
  ['B25', '标签纸', '文具'],
]
export default function CommandCatalog() {
  const [list, change] = useState<string[]>([])
  return (
    <Card style={stack}>
      <div style={row}>
        <Package aria-hidden size={19} />
        <strong style={{ marginRight: 'auto' }}>物料领用</strong>
        <Badge tone="primary">{list.length} 项</Badge>
      </div>
      <CommandPalette
        title="添加物料"
        triggerLabel="搜索物料或货号"
        placeholder="试试 A12 或 文具"
        items={stock.map(([code, name, group]) => ({
          value: name,
          label: name,
          group,
          description: code + (list.includes(name) ? ' · 已添加' : ''),
          icon: <Plus />,
          disabled: list.includes(name),
        }))}
        onSelect={(item) => change([...list, item])}
      />
      <div style={panel} aria-live="polite">
        {!list.length && <span style={{ color: 'var(--yuani-muted)' }}>请从物料库添加领用项。</span>}
        {list.map((name) => (
          <div key={name} style={row}>
            <strong style={{ marginRight: 'auto' }}>{name}</strong>
            <Button
              variant="secondary"
              aria-label={'移除' + name}
              onClick={() => change(list.filter((x) => x !== name))}
            >
              移除
            </Button>
          </div>
        ))}
      </div>
    </Card>
  )
}
