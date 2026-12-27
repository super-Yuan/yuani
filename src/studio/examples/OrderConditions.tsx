import { useState } from 'react'
import { PackageSearch, RotateCcw } from 'lucide-react'
import {
  Card,
  Badge,
  Button,
  Table,
  FilterBuilder,
  compileFilter,
  type FilterGroup,
  type FilterField,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const fields: FilterField[] = [
  { key: 'status', label: '订单状态', type: 'enum', options: ['待发货', '已发货', '已签收'] },
  { key: 'amount', label: '金额', type: 'number' },
  { key: 'product', label: '商品', type: 'text' },
  { key: 'date', label: '下单日期', type: 'date' },
]
const initial: FilterGroup = {
  logic: 'and',
  rules: [
    { field: 'status', operator: 'in', value: ['待发货', '已发货'] },
    { field: 'amount', operator: 'gte', value: 300 },
  ],
}
const orders = [
  { product: '竹节玻璃壶', status: '待发货', amount: 368, date: '2026-10-12' },
  { product: '青瓷盖碗', status: '已签收', amount: 520, date: '2026-10-13' },
  { product: '山纹茶盘', status: '已发货', amount: 680, date: '2026-10-15' },
  { product: '黄铜茶夹', status: '待发货', amount: 92, date: '2026-10-16' },
  { product: '桂花乌龙礼盒', status: '待发货', amount: 300, date: '2026-10-18' },
]
export default function OrderConditions() {
  const [group, setGroup] = useState(initial)
  const hits = orders.filter(compileFilter(group, fields))
  return (
    <Card style={stack}>
      <div style={row}>
        <PackageSearch aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={heading}>茶器店订单</strong>
        <Button variant="secondary" onClick={() => setGroup(initial)}>
          <RotateCcw aria-hidden size={15} />
          重置
        </Button>
      </div>
      <FilterBuilder aria-label="订单筛选" fields={fields} value={group} onChange={setGroup} />
      <div role="status" style={row}>
        <Badge tone="primary">
          匹配 {hits.length} / {orders.length} 笔
        </Badge>
        <strong style={{ marginInlineStart: 'auto' }}>
          合计 ¥{hits.reduce((sum, item) => sum + item.amount, 0).toLocaleString('zh-CN')}
        </strong>
      </div>
      <Table
        aria-label="匹配订单"
        rows={hits}
        rowKey={(item) => item.product}
        density="compact"
        empty="没有符合条件的订单，试试降低金额门槛。"
        columns={[
          { key: 'product', title: '商品', render: (item) => item.product },
          {
            key: 'status',
            title: '状态',
            render: (item) => (
              <Badge
                tone={
                  item.status === '待发货'
                    ? 'warning'
                    : item.status === '已发货'
                      ? 'primary'
                      : 'success'
                }
              >
                {item.status}
              </Badge>
            ),
          },
          {
            key: 'date',
            title: '下单日期',
            render: (item) => item.date,
            sort: (a, b) => a.date.localeCompare(b.date),
          },
          {
            key: 'amount',
            title: '金额',
            align: 'right',
            render: (item) => '¥' + item.amount,
            sort: (a, b) => a.amount - b.amount,
          },
        ]}
      />
    </Card>
  )
}
