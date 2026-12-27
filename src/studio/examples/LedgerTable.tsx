import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { Button, Card, Table, type TableFilters } from '../../lib/Primitives.tsx'

const sales = [
  { store: '江湾店', city: '上海', channel: '到店', count: 86, paid: 3650, refund: 48 },
  { store: '武林店', city: '杭州', channel: '外送', count: 51, paid: 2380, refund: 102 },
  { store: '江湾店', city: '上海', channel: '外送', count: 43, paid: 2050, refund: 56 },
  { store: '文三店', city: '杭州', channel: '到店', count: 72, paid: 3210, refund: 0 },
  { store: '淮海店', city: '上海', channel: '到店', count: 94, paid: 4120, refund: 24 },
  { store: '南门店', city: '苏州', channel: '到店', count: 65, paid: 2750, refund: 40 },
]
const money = (n: number) => '¥' + n.toLocaleString('zh-CN')

export default function LedgerTable() {
  const [filters, setFilters] = useState<TableFilters>({})
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ReceiptText size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>门店账簿</strong>
        <Button
          variant="secondary"
          disabled={!Object.keys(filters).length}
          onClick={() => setFilters({})}
          style={{ fontSize: 13, minHeight: 30 }}
        >
          重置筛选
        </Button>
      </div>
      <Table
        aria-label="门店账簿"
        rows={sales}
        rowKey={(r) => r.store + r.channel}
        density="compact"
        style={{ minWidth: 640, whiteSpace: 'nowrap' }}
        filters={filters}
        onFiltersChange={setFilters}
        columns={[
          {
            key: 'store',
            title: '门店',
            fixed: 'left',
            render: (r) => <strong>{r.store}</strong>,
            summary: (list) => '合计 · ' + list.length,
          },
          { key: 'city', title: '城市', group: '来源', render: (r) => r.city, filter: (r) => r.city },
          {
            key: 'channel',
            title: '渠道',
            group: '来源',
            render: (r) => r.channel,
            filter: (r) => r.channel,
          },
          {
            key: 'count',
            title: '单量',
            group: '交易',
            align: 'right',
            render: (r) => r.count,
            sort: (a, b) => a.count - b.count,
            summary: (list) => list.reduce((sum, r) => sum + r.count, 0),
          },
          {
            key: 'paid',
            title: '实付',
            group: '交易',
            align: 'right',
            render: (r) => money(r.paid),
            summary: (list) => money(list.reduce((sum, r) => sum + r.paid, 0)),
          },
          {
            key: 'refund',
            title: '退款',
            group: '交易',
            align: 'right',
            render: (r) => money(r.refund),
            summary: (list) => money(list.reduce((sum, r) => sum + r.refund, 0)),
          },
          {
            key: 'net',
            title: '净收入',
            align: 'right',
            render: (r) => money(r.paid - r.refund),
            summary: (list) => (
              <span style={{ color: 'var(--yuani-success-text)' }}>
                {money(list.reduce((sum, r) => sum + r.paid - r.refund, 0))}
              </span>
            ),
          },
        ]}
      />
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
        在城市、渠道列勾选多个值，表尾只汇总筛选后的交易。
      </span>
    </Card>
  )
}
