import { useState } from 'react'
import { Assistant, Badge, Card } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-4)',
  width: '100%',
  maxWidth: 510,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  padding: 'var(--yuani-space-4)',
  lineHeight: 1.65,
  overflowWrap: 'anywhere',
} as const

const books = [
  {
    id: 'A-01',
    group: '借阅',
    title: '借阅规则',
    content: '图书借阅期限为 30 天。每张借书证最多同时借阅 8 本普通图书。',
    location: '一楼 · 自助借还区',
    hours: '09:00 – 20:30',
  },
  {
    id: 'A-02',
    group: '续借',
    title: '续借申请',
    content: '到期前可在线续借一次，延长 15 天。已被其他读者预约的书籍需按期归还。',
    location: '一楼 · 读者服务台',
    hours: '09:00 – 18:00',
  },
  {
    id: 'B-01',
    group: '自习室',
    title: '自习室预约',
    content: '自习室可提前一天预约，开始后请在 15 分钟内扫码签到。',
    location: '二楼 · 东侧自习室',
    hours: '08:30 – 21:00',
  },
]
export default function LibraryAssistant() {
  const [id, locate] = useState('')
  const desk = books.find((book) => book.id === id)
  return (
    <div style={frame}>
      <Assistant title="图书馆服务台" records={books} selectedId={id} onSourceSelect={locate} />
      <Card style={panel}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>服务窗口</strong>
          {desk && <Badge tone="success">已定位 · {desk.id}</Badge>}
        </div>
        <div aria-live="polite">
          {desk ? (
            <div style={row}>
              <span style={{ marginRight: 'auto' }}>{desk.location}</span>
              <span>{desk.hours}</span>
            </div>
          ) : (
            '点击回答下的引用来源，查找办理地点和开放时间。'
          )}
        </div>
      </Card>
    </div>
  )
}
