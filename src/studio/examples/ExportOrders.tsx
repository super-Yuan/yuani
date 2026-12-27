import { useState } from 'react'
import { Card, Switch, DataExporter } from '../../lib/Primitives.tsx'
const orders = {
  columns: ['订单编号', '金额', '状态'],
  rows: [
    ['A-001', '670', '已支付'],
    ['A-002', '480', '待支付'],
    ['A-003', '1500', '已支付'],
    ['A-004', '235', '已退款'],
  ],
  numericColumns: ['金额'],
}
export default function ExportOrders() {
  const [paid, setPaid] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>订单对账</strong>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Switch checked={paid} onChange={(e) => setPaid(e.currentTarget.checked)} />
          仅已支付
        </label>
      </div>
      <DataExporter
        data={orders}
        filtered={orders.rows.flatMap((row, i) => (!paid || row[2] === '已支付' ? [i] : []))}
        filename="订单对账"
        defaultFormat="xlsx"
      />
    </Card>
  )
}
