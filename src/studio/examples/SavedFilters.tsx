import { useState } from 'react'
import { Boxes, BookmarkPlus, Undo2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  FilterBuilder,
  compileFilter,
  parseFilterGroup,
  type FilterField,
  type FilterGroup,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const fields: FilterField[] = [
  { key: 'units', label: '现货件数', type: 'number' },
  { key: 'depot', label: '仓库', type: 'enum' },
  { key: 'name', label: '品名', type: 'text' },
]
const initial: FilterGroup = {
  logic: 'and',
  rules: [
    { field: 'units', operator: 'lte', value: 20 },
    { field: 'depot', operator: 'in', value: ['东仓', '西仓'] },
  ],
}
const inventory = [
  { name: '青花笔筒', units: 12, depot: '东仓' },
  { name: '陶制笔搁', units: 30, depot: '东仓' },
  { name: '棉纸信笺', units: 8, depot: '西仓' },
  { name: '黄铜书夹', units: 20, depot: '北仓' },
]
export default function SavedFilters() {
  const [saved, store] = useState(initial)
  const [group, edit] = useState(initial)
  const [message, report] = useState('当前方案仅在本次演示中保存。')
  const [locked, lock] = useState(false)
  const hits = inventory.filter(compileFilter(group, fields))
  function save() {
    try {
      store(parseFilterGroup(group, fields))
      report('已保存当前预警条件。')
    } catch (error) {
      report(error instanceof Error ? error.message : '请检查条件。')
    }
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Boxes size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>文具库存预警</strong>
        <Button variant="secondary" aria-pressed={locked} onClick={() => lock(!locked)}>
          {locked ? '继续编辑' : '锁定条件'}
        </Button>
      </div>
      <FilterBuilder
        fields={fields}
        value={group}
        disabled={locked}
        onChange={(next) => {
          edit(next)
          report('有未保存的更改。')
        }}
      />
      <div style={row}>
        <Button onClick={save} disabled={locked}>
          <BookmarkPlus size={16} aria-hidden />
          保存方案
        </Button>
        <Button
          variant="secondary"
          disabled={locked}
          onClick={() => {
            edit(saved)
            report('已恢复上次保存的条件。')
          }}
        >
          <Undo2 size={15} aria-hidden />
          恢复方案
        </Button>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }} role="status">
          {message}
        </span>
      </div>
      <div
        style={{ ...stack, gap: 12, background: 'var(--yuani-canvas)', padding: 14, borderRadius: 10 }}
      >
        <strong role="status">预警清单 · {hits.length} 项</strong>
        {hits.map((item) => (
          <div key={item.name} style={row}>
            <Badge>{item.depot}</Badge>
            <span style={{ marginInlineEnd: 'auto' }}>{item.name}</span>
            <Badge tone="warning">现货 {item.units} 件</Badge>
          </div>
        ))}
      </div>
    </Card>
  )
}
