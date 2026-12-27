import { useState } from 'react'
import { PlaneTakeoff, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Table } from '../../lib/Primitives.tsx'

const flights = [
  { id: 'MU 5103', city: '北京大兴', gate: 'A08', time: '08:35', state: '登机中' },
  { id: 'CZ 3534', city: '广州白云', gate: 'B12', time: '09:10', state: '候机' },
  { id: 'CA 4508', city: '成都双流', gate: 'C25', time: '09:45', state: '延误' },
  { id: 'FM 9235', city: '厦门高崎', gate: 'B06', time: '10:20', state: '候机' },
]

export default function LayoutTable() {
  const [order, changeOrder] = useState<string[]>([])
  const [widths, changeWidths] = useState<Record<string, number>>({})
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <PlaneTakeoff size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>航班看板</strong>
        <Button
          variant="secondary"
          style={{ fontSize: 13, minHeight: 30 }}
          disabled={!order.length && !Object.keys(widths).length}
          onClick={() => {
            changeOrder([])
            changeWidths({})
          }}
        >
          <RotateCcw size={14} aria-hidden /> 恢复布局
        </Button>
      </div>
      <Table
        aria-label="航班看板"
        rows={flights}
        rowKey={(flight) => flight.id}
        density="compact"
        resizable
        reorderable
        columnOrder={order}
        onColumnOrderChange={changeOrder}
        columnWidths={widths}
        onColumnWidthsChange={changeWidths}
        columns={[
          { key: 'id', title: '航班', width: 126, render: (row) => <strong>{row.id}</strong> },
          { key: 'city', title: '目的地', width: 158, minWidth: 112, render: (row) => row.city },
          { key: 'gate', title: '登机口', width: 116, minWidth: 106, render: (row) => row.gate },
          {
            key: 'time',
            title: '起飞',
            width: 120,
            render: (row) => row.time,
            sort: (a, b) => a.time.localeCompare(b.time),
          },
          {
            key: 'state',
            title: '状态',
            width: 118,
            render: (row) => (
              <Badge
                tone={row.state === '登机中' ? 'success' : row.state === '延误' ? 'warning' : 'neutral'}
              >
                {row.state}
              </Badge>
            ),
          },
        ]}
      />
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
        拖动把手换位，拖动分隔线调宽。聚焦后按 ← 或 → 微调，双击分隔线恢复该列宽度。
      </span>
    </Card>
  )
}
