import { useState } from 'react'
import { Card, Badge, GenerativeView } from '../../lib/Primitives.tsx'
const tickets = {
  columns: ['工单', '负责人', '预计工时', '状态'],
  numericColumns: ['预计工时'],
  rows: [
    ['同步配置', '姜辰', '2', '待分配'],
    ['发布复盘', '许宁', '3', '待分配'],
  ],
}
export default function GeneratedTriage() {
  const [data, save] = useState(tickets)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>服务台</strong>
        <Badge tone="primary">已派单 {data.rows.filter((r) => r[3] === '处理中').length} 件</Badge>
      </div>
      <GenerativeView
        data={data}
        blocks={[
          { type: 'table', title: '工单列表' },
          { type: 'form', id: 'edit', title: '调整任务', columns: ['负责人', '预计工时'] },
          { type: 'action', id: 'assign', title: '派发工单', columns: ['工单'] },
        ]}
        onAction={({ id, index, values }) => {
          const rows = data.rows.map((row) => [...row])
          const row = rows[index]
          if (id === 'edit') {
            if (!values.负责人.trim() || !(Number(values.预计工时) > 0))
              return '负责人不能为空，工时须大于 0。'
            row[1] = values.负责人.trim()
            row[2] = values.预计工时
          } else if (id === 'assign') {
            if (row[3] === '处理中') return '此工单已派发。'
            row[3] = '处理中'
          } else return '不支持的操作。'
          save({ ...data, rows })
        }}
      />
    </Card>
  )
}
