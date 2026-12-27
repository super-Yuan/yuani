import { useState } from 'react'
import { Wheat, RotateCcw } from 'lucide-react'
import { Card, Table, Button, Statistic, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const dough = [
  { name: '面粉', grams: 280, color: '#d28b44' },
  { name: '清水', grams: 185, color: '#4d9eac' },
  { name: '橄榄油', grams: 18, color: '#79945d' },
  { name: '盐', grams: 5, color: '#9d8db8' },
  { name: '酵母', grams: 3, color: '#905740' },
]

export default function RecipeTable() {
  const [items, setItems] = useState(dough)
  const [version, reset] = useState(0)
  const total = items.reduce((n, item) => n + item.grams, 0)
  const water = items.find((item) => item.name === '清水')!.grams
  const flour = items.find((item) => item.name === '面粉')!.grams
  return (
    <Card style={stack}>
      <div style={row}>
        <Wheat aria-hidden size={20} color="#a55e24" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>烘焙配方</strong>
        <Badge tone="warning">橄榄油面包</Badge>
      </div>
      <div style={{ ...stack, padding: 16, background: '#fff8ef', borderRadius: 12, gap: 12 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Statistic
            title="面团总重"
            value={total}
            suffix="克"
            valueStyle={{ color: '#78451b', fontSize: 24 }}
          />
          <Statistic
            title="水粉比"
            value={(water / flour) * 100}
            precision={1}
            suffix="%"
            valueStyle={{ color: '#366f79', fontSize: 24 }}
          />
        </div>
        <div aria-hidden style={{ display: 'flex', gap: 2, borderRadius: 6, overflow: 'hidden' }}>
          {items.map((item) => (
            <span
              key={item.name}
              style={{ background: item.color, flex: item.grams, height: 9, minWidth: 3 }}
            />
          ))}
        </div>
      </div>
      <Table
        mode="editable"
        key={version}
        aria-label="烘焙配方"
        rows={items}
        rowKey={(r) => r.name}
        density="compact"
        onChange={setItems}
        columns={[
          {
            key: 'name',
            title: '原料',
            render: (r) => (
              <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span
                  aria-hidden
                  style={{ background: r.color, width: 8, height: 8, borderRadius: 4, flex: 'none' }}
                />
                {r.name}
              </span>
            ),
          },
          {
            key: 'grams',
            title: '克数',
            align: 'right',
            editable: true,
            sort: (a, b) => a.grams - b.grams,
            validate: (text) =>
              Number.isInteger(+text) && +text > 0 && +text <= 1000 ? '' : '请输入 1 至 1000 的整数',
          },
          {
            key: 'share',
            title: '占比',
            align: 'right',
            render: (r) => ((r.grams / total) * 100).toFixed(1) + '%',
          },
        ]}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 140px' }}>点克数修改，回车保存。</span>
        <Button
          variant="secondary"
          onClick={() => {
            setItems(dough)
            reset(version + 1)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          还原配方
        </Button>
      </div>
    </Card>
  )
}
