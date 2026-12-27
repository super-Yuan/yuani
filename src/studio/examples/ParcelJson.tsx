import { useState } from 'react'
import { Badge, Button, Card, JsonViewer } from '../../lib/Primitives.tsx'

const shipments = [
  {
    id: 'SF-218',
    destination: '杭州',
    delivered: false,
    events: [
      { time: '08:12', station: '上海虹桥', status: '已揽收' },
      { time: '12:35', station: '嘉兴', status: '运输中' },
    ],
  },
  {
    id: 'SF-219',
    destination: '苏州',
    delivered: true,
    events: [
      { time: '09:30', station: '无锡', status: '已发出' },
      { time: '15:10', station: '苏州园区', status: '已签收' },
    ],
  },
]

export default function ParcelJson() {
  const [index, show] = useState(0)
  const parcel = shipments[index]
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong style={{ marginRight: 'auto' }}>物流轨迹</strong>
        <Badge tone={parcel.delivered ? 'success' : 'primary'}>
          {parcel.delivered ? '已签收' : '运输中'}
        </Badge>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {shipments.map((item, i) => (
          <Button
            key={item.id}
            variant={index === i ? 'primary' : 'secondary'}
            aria-pressed={i === index}
            onClick={() => show(i)}
          >
            {item.id}
          </Button>
        ))}
      </div>
      <JsonViewer
        key={parcel.id}
        value={parcel}
        aria-label={parcel.id + ' 轨迹数据'}
        defaultExpandedDepth={3}
        maxHeight={280}
      />
    </Card>
  )
}
