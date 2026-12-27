import { useState } from 'react'
import { Mountain } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

const stops = [
  { name: '山脚', distance: 0 },
  { name: '竹林', distance: 2.5 },
  { name: '云台', distance: 5 },
  { name: '峰顶', distance: 8 },
]

export default function TrailDashboardProgress() {
  const [current, arrive] = useState(stops[1])
  const total = stops[stops.length - 1].distance
  const remaining = total - current.distance
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={row}>
        <Mountain size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>云岭步道</strong>
        <Badge tone={remaining ? 'primary' : 'success'}>{remaining ? '全程 8 km' : '已登顶'}</Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-evenly', gap: 16, paddingBlock: 8 }}>
        <Progress
          mode="dashboard"
          aria-label="登山进度"
          max={total}
          value={current.distance}
          tone={remaining ? 'primary' : 'success'}
          style={{ width: 134 }}
        />
        <div style={{ display: 'grid', gap: 6 }} role="status">
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>已到达 · {current.name}</span>
          <strong style={{ fontSize: 24 }}>{current.distance} km</strong>
          <span>{remaining ? '距峰顶 ' + remaining + ' km' : '完成全程'}</span>
        </div>
      </div>
      <div style={row}>
        {stops.map((stop) => (
          <Button
            key={stop.name}
            style={{ flex: '1 0 auto', paddingInline: 8 }}
            variant={current === stop ? 'primary' : 'secondary'}
            aria-pressed={current === stop}
            onClick={() => arrive(stop)}
          >
            {stop.name}
          </Button>
        ))}
      </div>
    </Card>
  )
}
