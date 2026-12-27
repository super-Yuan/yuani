import { useState } from 'react'
import { MapPin, CalendarDays } from 'lucide-react'
import { Card, QRCode, Segmented, Typography, Switch, Space } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const events = [
  ['日落写生', '周五 17:30', '东岸草坪', '自备纸笔', '#b45d2c', '#ffdc94'],
  ['河岸夜跑', '周六 19:00', '白桥南口', '穿反光背心', '#355198', '#b7d1ff'],
  ['天台野餐', '周日 11:00', '花园平台', '带一份小食', '#126452', '#b7efde'],
]
export default function MeetQR() {
  const [name, pick] = useState(events[0][0]),
    [extra, include] = useState(true)
  const [, time, place, tip, ink, bg] = events.find((item) => item[0] === name)!
  const text = [name, time, place, extra ? tip : ''].filter(Boolean).join(' · ')
  return (
    <Card style={stack}>
      <div style={row}>
        <CalendarDays aria-hidden size={18} color="var(--yuani-primary)" />
        <strong>周末小聚</strong>
      </div>
      <Segmented block aria-label="选择活动" value={name} onChange={pick} options={events.map((e) => e[0])} />
      <Space justify="center" size="lg" style={{ background: bg, color: ink, borderRadius: 12, padding: 18 }}>
        <div style={{ ...stack, gap: 9, flex: '1 0 110px', color: '#192235' }}>
          <Typography variant="title">{name}</Typography>
          <strong>{time}</strong>
          <Space>
            <MapPin size={15} aria-hidden />
            {place}
          </Space>
        </div>
        <QRCode value={text} aria-label="活动二维码" size={142} />
      </Space>
      <label style={row}>
        <Switch checked={extra} onChange={(e) => include(e.currentTarget.checked)} />
        附上准备事项
      </label>
      <Typography variant="caption" tone="muted" role="status">
        扫码内容为「{text}」
      </Typography>
    </Card>
  )
}
