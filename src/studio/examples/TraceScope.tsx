import { useState } from 'react'
import { AgentTrace, Button } from '../../lib/Primitives.tsx'
const items = ['取出提纲', '检查缓存', '检索资料', '定位原文', '汇总引用', '核实链接', '输出摘要'].map(
  (title, i) => ({
    id: 'R-' + (i + 1),
    title,
    duration: [110, 0, 420, 200, 580, 765, undefined][i],
    status: i === 6 ? '待执行' : '已完成',
    detail: [
      '读取 4 个章节。',
      '命中本地缓存。',
      '找到 6 篇资料。',
      '已定位 3 个段落。',
      '归并重复引用。',
      '已核实 5 个链接。',
      '等待编辑确认。',
    ][i],
  }),
)
export default function TraceScope() {
  const [scope, filter] = useState('全部')
  const rows = items.filter((item) => scope === '全部' || item.status === scope)
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['全部', '待执行', '异常'].map((status) => (
          <Button
            key={status}
            aria-pressed={scope === status}
            variant={scope === status ? 'primary' : 'secondary'}
            onClick={() => filter(status)}
          >
            {status}
          </Button>
        ))}
      </div>
      <AgentTrace items={rows} defaultActiveId="R-5" emptyText="当前范围没有异常调用" />
    </div>
  )
}
