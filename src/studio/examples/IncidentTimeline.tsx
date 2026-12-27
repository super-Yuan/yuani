import { useState } from 'react'
import { Activity, TriangleAlert, Undo2, Check, Search } from 'lucide-react'
import { Badge, Button, Card, EventTimeline, type TimelineItem } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const log: TimelineItem[] = [
  {
    key: 0,
    title: '检测到异常',
    description: '预览服务的平均响应时间升至 3.2 秒。',
    time: '14:02',
    tone: 'danger',
    icon: <TriangleAlert />,
  },
  {
    key: 1,
    title: '定位到缓存失效',
    description: '新规则导致大量重复请求。',
    time: '14:05',
    tone: 'warning',
    icon: <Search />,
  },
  {
    key: 2,
    title: '已回滚缓存规则',
    description: '响应时间开始下降，等待复测。',
    time: '14:08',
    tone: 'primary',
    icon: <Undo2 />,
  },
  {
    key: 3,
    title: '服务恢复',
    description: '平均响应时间回落到 180 毫秒。',
    time: '14:12',
    tone: 'success',
    icon: <Check />,
  },
]
export default function IncidentTimeline() {
  const [stage, next] = useState(0)
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <Activity size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>故障演练</strong>
        <Badge tone={stage === 3 ? 'success' : stage === 0 ? 'danger' : 'warning'} role="status">
          {['告警', '已定位', '待验证', '已恢复'][stage]}
        </Badge>
      </div>
      <EventTimeline aria-label="处置记录" items={log.slice(0, stage + 1)} />
      <Button onClick={() => next((stage + 1) % 4)}>
        {['排查原因', '模拟回滚', '验证恢复', '重新演练'][stage]}
      </Button>
    </Card>
  )
}
