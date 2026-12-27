import { useId, useState } from 'react'
import { Clock3, MapPin, Users } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'

const venues = [
  {
    value: '上海',
    label: '上海',
    children: [
      {
        value: '徐汇',
        label: '徐汇',
        children: [
          { value: '南岸厅', label: '南岸厅' },
          { value: '松间厅', label: '松间厅', disabled: true },
        ],
      },
      {
        value: '静安',
        label: '静安',
        children: [
          { value: '云阶厅', label: '云阶厅' },
          { value: '天台厅', label: '天台厅' },
        ],
      },
    ],
  },
  {
    value: '杭州',
    label: '杭州',
    children: [
      {
        value: '西湖',
        label: '西湖',
        children: [
          { value: '听雨厅', label: '听雨厅' },
          { value: '青山厅', label: '青山厅' },
        ],
      },
      { value: '滨江', label: '滨江', children: [{ value: '星河厅', label: '星河厅' }] },
    ],
  },
]
const rooms: Record<string, [number, string]> = {
  南岸厅: [8, '14:00'],
  云阶厅: [16, '10:00'],
  天台厅: [6, '16:30'],
  听雨厅: [12, '13:00'],
  青山厅: [24, '09:30'],
  星河厅: [20, '11:00'],
}

export default function VenueCascader() {
  const id = useId()
  const [path, setPath] = useState(['上海', '徐汇', '南岸厅'])
  const [booked, book] = useState(false)
  const room = rooms[path[2]]
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={row}>
        <MapPin size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>预约会议室</strong>
        <Badge tone={booked ? 'success' : room ? 'primary' : 'neutral'} role="status">
          {booked ? '已预约' : room ? '可预约' : '待选择'}
        </Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>会议地点</label>
        <Select
          mode="cascader"
          id={id}
          aria-label="会议地点"
          placeholder="选择城市、区域和会议室"
          options={venues}
          value={path}
          onChange={setPath}
          disabled={booked}
        />
      </div>
      <div
        role="status"
        style={{ display: 'grid', gap: 10, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 10 }}
      >
        {room ? (
          <>
            <strong>{path[2]}</strong>
            <div style={{ ...row, color: 'var(--yuani-muted)', fontSize: 13 }}>
              <Users size={15} aria-hidden />
              {room[0]} 人
              <Clock3 size={15} style={{ marginLeft: 6 }} aria-hidden />
              明天 {room[1]}
            </div>
          </>
        ) : (
          <span style={{ color: 'var(--yuani-muted)' }}>选定地点后查看容量和可用时段</span>
        )}
      </div>
      <Button variant={booked ? 'secondary' : 'primary'} disabled={!room} onClick={() => book(!booked)}>
        {booked ? '取消预约' : '确认预约'}
      </Button>
    </Card>
  )
}
