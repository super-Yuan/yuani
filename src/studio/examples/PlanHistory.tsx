import { useState } from 'react'
import { AgentPlan, Button, Card } from '../../lib/Primitives.tsx'
const rows = [
  '核对反馈范围',
  '提取售后记录',
  '匹配工单编号',
  '整理退换原因',
  '标记重复反馈',
  '汇总周报',
  '提交人工复核',
].map((title, i) => ({
  title,
  id: 'task-' + i,
  status: i < 5 ? '已完成' : i === 5 ? '进行中' : '待处理',
  description: '记录编号 T0' + (i + 1) + ' · 本批共 17 条工单',
}))
export default function PlanHistory() {
  const [fold, setFold] = useState(false)
  const [active, select] = useState(rows[0].id)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Button variant="secondary" disabled={fold} onClick={() => select(rows[5].id)}>
          定位执行中任务
        </Button>
        <Button variant="secondary" onClick={() => setFold(!fold)}>
          {fold ? '恢复记录' : '清空记录'}
        </Button>
      </div>
      <AgentPlan aria-label="售后复盘 · 只读" items={fold ? [] : rows} activeId={active} onSelect={select} />
    </Card>
  )
}
