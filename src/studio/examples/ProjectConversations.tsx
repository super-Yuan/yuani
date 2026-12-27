import { useState } from 'react'
import { Bubble, Card, Conversations } from '../../lib/Primitives.tsx'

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

const topics = [
  {
    id: 'mobile',
    title: '移动端适配',
    summary: '窄屏导航走查',
    time: '10:20',
    pinned: true,
    question: '当前还需要验证哪些尺寸？',
    answer: '请复核 360 px 宽度下的导航折叠和表单换行。',
  },
  {
    id: 'weekly',
    title: '周报汇总',
    summary: '任务完成情况',
    time: '09:36',
    pinned: false,
    question: '本周进展怎么样？',
    answer: '本周完成 12 项任务，另外 3 项正在等待验收。',
  },
  {
    id: 'beta',
    title: '内测计划',
    summary: '邀请与访谈安排',
    time: '昨天',
    pinned: false,
    question: '内测访谈定在什么时候？',
    answer: '下周二下午安排首场访谈，周四整理第一份反馈报告。',
  },
]
export default function ProjectConversations() {
  const [items, replace] = useState(topics)
  const [active, select] = useState('mobile')
  const current = items.find((item) => item.id === active) ?? items[0]
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>产品工作区</strong>
        <span style={{ color: 'var(--yuani-muted)' }}>
          已置顶 {items.filter((item) => item.pinned).length} 条
        </span>
      </div>
      <Conversations
        items={items}
        selectedId={active}
        onSelect={select}
        onPin={(id, pinned) => replace(items.map((item) => (item.id === id ? { ...item, pinned } : item)))}
      />
      <div key={current.id} style={panel} aria-live="polite">
        <Bubble role="user" content={current.question} />
        <Bubble name="项目助手" content={current.answer} />
      </div>
    </Card>
  )
}
