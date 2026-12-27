import { useState } from 'react'
import { BellRing, RotateCcw } from 'lucide-react'
import { Card, Tree, Button, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const items = [
  {
    value: 'orders',
    label: '订单日报',
    children: [
      { value: 'return', label: '退款申请' },
      { value: 'late', label: '配送超时' },
    ],
  },
  {
    value: 'inventory',
    label: '库存周报',
    children: [
      { value: 'short', label: '库存预警' },
      { value: 'restock', label: '补货到仓' },
    ],
  },
]
const labels = items.flatMap((item) => [item, ...item.children])
const defaults = ['orders', 'short']
export default function SubscriptionTree() {
  const [active, apply] = useState(defaults)
  const [notice, report] = useState('正在接收')
  return (
    <Card style={stack}>
      <div style={row}>
        <BellRing size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>店长消息订阅</strong>
      </div>
      <small style={{ color: 'var(--yuani-muted)' }}>
        汇总报告与实时消息可独立订阅，勾选日报不会自动开启每条提醒。
      </small>
      <form
        style={stack}
        onSubmit={(event) => {
          event.preventDefault()
          apply(new FormData(event.currentTarget).getAll('topics').map(String))
          report('订阅已更新')
        }}
        onReset={() => {
          apply(defaults)
          report('已恢复默认订阅')
        }}
      >
        <Tree
          mode="checkable"
          aria-label="订阅内容"
          name="topics"
          checkStrictly
          searchable={false}
          items={items}
          defaultValue={defaults}
          defaultExpanded={['orders', 'inventory']}
        />
        <div style={row}>
          <Button type="submit">更新订阅</Button>
          <Button type="reset" variant="secondary">
            <RotateCcw size={14} aria-hidden />
            恢复默认
          </Button>
        </div>
      </form>
      <div style={row} role="status">
        <small style={{ color: 'var(--yuani-muted)' }}>{notice}</small>
        {labels
          .filter((node) => active.includes(node.value))
          .map((node) => (
            <Badge key={node.value} tone="primary">
              {node.label}
            </Badge>
          ))}
        {!active.length && <Badge>已暂停接收</Badge>}
      </div>
    </Card>
  )
}
