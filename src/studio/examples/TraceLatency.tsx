import { useState } from 'react'
import { AgentTrace, Badge } from '../../lib/Primitives.tsx'

const calls = [
  {
    id: 'A-17',
    title: '解析选址要求',
    agent: '规划助手',
    duration: 132,
    status: '成功',
    detail: '目标区域为城西，要求步行十分钟内可达地铁站。',
  },
  {
    id: 'A-18',
    title: '查询周边站点',
    agent: '地图服务',
    duration: 1860,
    status: '成功',
    detail: '从 28 个候选点位中找到 7 个符合要求的地点。',
  },
  {
    id: 'A-19',
    title: '核验营业条件',
    agent: '资料助手',
    duration: 436,
    status: '成功',
    detail: '其中 5 个点位支持晚间营业。',
  },
  {
    id: 'A-20',
    title: '生成选址建议',
    agent: '规划助手',
    status: '进行中',
    detail: '正在比较租金与预计客流。',
  },
]
export default function TraceLatency() {
  const [active, select] = useState('A-17')
  const [record, locate] = useState('')
  const found = calls.find((call) => call.id === record)
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <AgentTrace items={calls} activeId={active} onSelect={select} onLocate={locate} />
      <div role="status">
        {found ? (
          <>
            <Badge tone="primary">{found.id}</Badge> {found.agent} · {found.title}
          </>
        ) : (
          '选择一次调用，再定位关联记录。'
        )}
      </div>
    </div>
  )
}
