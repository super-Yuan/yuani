import { useState } from 'react'
import { BellOff, MessageCircle, PhoneCall } from 'lucide-react'
import { Badge, Button, Card, Radio, Segmented } from '../../lib/Primitives.tsx'

const panel = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 540,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
} as const
const options = [
  {
    value: '站内消息',
    description: '在消息中心查看',
    icon: <MessageCircle size={18} />,
  },
  {
    value: '电话回访',
    description: '预约接听时间',
    icon: <PhoneCall size={18} />,
  },
  { value: '无需回访', description: '只记录建议', icon: <BellOff size={18} /> },
]
export default function FeedbackChannelCards() {
  const [method, choose] = useState('电话回访')
  const [time, schedule] = useState('下午')
  const [saved, save] = useState('')
  const preference = method === '电话回访' ? '工作日' + time + '电话回访' : method
  return (
    <Card style={panel}>
      <div style={row}>
        <strong style={{ fontSize: 16 }}>希望如何收到反馈？</strong>
        <Badge tone="primary">体验调研</Badge>
      </div>
      <Radio
        mode="card"
        columns={3}
        aria-label="回访方式"
        options={options}
        value={method}
        onChange={choose}
      />
      {method === '电话回访' && (
        <div style={row}>
          <span>方便接听的时段</span>
          <Segmented
            aria-label="工作日接听时段"
            options={['上午', '中午', '下午']}
            value={time}
            onChange={schedule}
          />
        </div>
      )}
      <div
        style={{
          ...row,
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
        }}
      >
        <span role="status" style={{ color: 'var(--yuani-muted)' }}>
          {saved === preference ? '已记录 · ' : ''}
          {preference}
        </span>
        <Button disabled={saved === preference} onClick={() => save(preference)}>
          记录偏好
        </Button>
      </div>
    </Card>
  )
}
