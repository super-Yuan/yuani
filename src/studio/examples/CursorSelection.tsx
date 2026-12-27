import { useState } from 'react'
import { MousePointer2, ScanSearch } from 'lucide-react'
import { AgentCursor, Badge, Button, Card } from '../../lib/Primitives.tsx'

const tickets = [
  { id: 'CS-120', title: '授权续期', owner: '叶林', minutes: 12 },
  { id: 'CS-127', title: '同步延迟', owner: '陈澄', minutes: 46 },
  { id: 'CS-132', title: '批量邀请', owner: '周唯', minutes: 25 },
]

export default function CursorSelection() {
  const [current, select] = useState(tickets[0])
  const [locating, locate] = useState(false)
  const oldest = tickets.reduce((a, b) => (a.minutes > b.minutes ? a : b))
  function pick(ticket: typeof current) {
    select(ticket)
    locate(false)
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>待响应工单</strong>
        <Button icon={<ScanSearch size={16} aria-hidden />} disabled={locating} onClick={() => locate(true)}>
          {locating ? '定位中…' : '定位等待最久的工单'}
        </Button>
      </div>
      <AgentCursor
        aria-label="工单定位"
        style={{ display: 'grid', gap: 10, padding: 5 }}
        step={locating ? { stage: 'choose', label: oldest.title, target: oldest.id } : null}
        onFinish={() => pick(oldest)}
      >
        {tickets.map((ticket) => (
          <Button
            key={ticket.id}
            data-cursor-anchor={ticket.id}
            aria-pressed={current.id === ticket.id}
            variant="secondary"
            onClick={() => pick(ticket)}
            style={{
              justifyContent: 'start',
              gap: 10,
              flexWrap: 'wrap',
              height: 'auto',
              padding: 12,
              background: current.id === ticket.id ? 'var(--yuani-primary-soft)' : undefined,
            }}
          >
            <span style={{ color: 'var(--yuani-muted)', fontVariantNumeric: 'tabular-nums' }}>
              {ticket.id}
            </span>
            <span style={{ marginRight: 'auto' }}>{ticket.title}</span>
            <Badge tone={ticket.minutes > 30 ? 'warning' : 'neutral'}>{ticket.minutes} 分钟</Badge>
          </Button>
        ))}
      </AgentCursor>
      <div
        role="status"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          color: 'var(--yuani-muted)',
        }}
      >
        <MousePointer2 size={16} aria-hidden />
        {current.title} · 由{current.owner}跟进
      </div>
    </Card>
  )
}
