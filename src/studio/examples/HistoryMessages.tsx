import { useEffect, useState } from 'react'
import { Button, MessageList, type MessageItem } from '../../lib/Primitives.tsx'

const frame = {
  minWidth: 0,
  width: '100%',
  maxWidth: 540,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-3)',
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

const records: MessageItem[] = [
  { id: '1', role: 'user', content: '如何安排交接？' },
  { id: '2', content: '先核对当前工单，再逐项交给接班同事。' },
  { id: '3', role: 'user', content: '交接时需要哪些信息？' },
  { id: '4', content: '请保留工单号、当前处理人、下一步和预计完成时间。' },
  { id: '5', role: 'user', content: '有哪些待办？' },
  { id: '6', content: 'A-027 等待客户补充截图，B-113 需要确认回访时间。' },
  { id: '7', role: 'user', content: '谁接手 A-027？' },
  { id: '8', content: 'A-027 已交给晚班同事林青，预计 18:30 再次回访。' },
]
export default function HistoryMessages() {
  const [start, change] = useState(4)
  const [loading, load] = useState(false)
  const [selected, pick] = useState('')
  const items = records.slice(start)
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      change((old) => Math.max(0, old - 2))
      load(false)
    }, 520)
    return () => window.clearTimeout(timer)
  }, [loading])
  return (
    <div style={frame}>
      <strong>值班交接 · 历史消息</strong>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Button variant="secondary" onClick={() => pick(items[0].id)}>
          定位首条
        </Button>
        <Button variant="secondary" onClick={() => pick('8')}>
          定位末条
        </Button>
        <span role="status" style={note}>
          已加载 {items.length} / {records.length} 条
        </span>
      </div>
      <MessageList
        items={items}
        height={320}
        follow={false}
        selectedId={selected}
        onSelect={pick}
        selectLabel="标记"
        onLoadMore={start ? () => load(true) : undefined}
        loading={loading}
      />
      <span style={note}>
        {selected
          ? '已标记 · ' + records.find((item) => item.id === selected)?.content
          : '在顶部加载历史消息，当前阅读位置会保留。'}
      </span>
    </div>
  )
}
