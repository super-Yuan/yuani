import { useState } from 'react'
import { Truck } from 'lucide-react'
import { Badge, Button, Card, Table } from '../../lib/Primitives.tsx'

const orders = [
  { id: 'D-104', hub: '南站', parcels: 24, status: '待派送' },
  { id: 'D-105', hub: '东站', parcels: 16, status: '待派送' },
  { id: 'D-106', hub: '南站', parcels: 32, status: '已签收' },
  { id: 'D-107', hub: '北站', parcels: 12, status: '待派送' },
  { id: 'D-108', hub: '南站', parcels: 18, status: '配送中' },
]

export default function DispatchTable() {
  const [rows, update] = useState(orders)
  const [notice, report] = useState('同一批次可包含多个站点，已签收和配送中的订单不可选。')
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Truck size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>配送调度</strong>
        <Badge tone="warning">{rows.filter((r) => r.status === '待派送').length} 单待派</Badge>
      </div>
      <Table
        aria-label="配送调度"
        rows={rows}
        rowKey={(row) => row.id}
        style={{ minWidth: 344, whiteSpace: 'nowrap' }}
        density="compact"
        rowSelection={{
          defaultSelectedKeys: ['D-104'],
          disabled: (row) => row.status !== '待派送',
          label: (row) => '订单 ' + row.id,
          actions: (selected, clear) => (
            <Button
              onClick={() => {
                update(rows.map((row) => (selected.includes(row) ? { ...row, status: '配送中' } : row)))
                clear()
                report(
                  '已派出 ' +
                    selected.length +
                    ' 单，共 ' +
                    selected.reduce((sum, row) => sum + row.parcels, 0) +
                    ' 件。',
                )
              }}
            >
              批量派送
            </Button>
          ),
        }}
        columns={[
          { key: 'id', title: '单号', render: (row) => <strong>{row.id}</strong> },
          { key: 'hub', title: '站点', filter: (row) => row.hub, render: (row) => row.hub },
          {
            key: 'parcels',
            title: '件数',
            align: 'right',
            sort: (a, b) => a.parcels - b.parcels,
            render: (row) => row.parcels,
          },
          {
            key: 'status',
            title: '进度',
            align: 'right',
            render: (row) => (
              <Badge
                tone={
                  row.status === '已签收' ? 'success' : row.status === '配送中' ? 'primary' : 'neutral'
                }
              >
                {row.status}
              </Badge>
            ),
          },
        ]}
      />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <span role="status" style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
          {notice}
        </span>
        <Button
          variant="secondary"
          style={{ fontSize: 13, whiteSpace: 'nowrap', minHeight: 30 }}
          disabled={rows === orders}
          onClick={() => {
            update(orders)
            report('已恢复初始配送进度。')
          }}
        >
          重置进度
        </Button>
      </div>
    </Card>
  )
}
