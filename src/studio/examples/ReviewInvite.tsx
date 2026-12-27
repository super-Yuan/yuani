import { useState } from 'react'
import { Check, Clock3, MapPin, Undo2 } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

export default function ReviewInvite() {
  const [answer, reply] = useState<'待回复' | '已接受' | '已婉拒'>('待回复')
  const waiting = answer === '待回复'
  const guests = [
    ['林', '#dbeafe'],
    ['陈', '#e3dbff'],
    ['顾', '#c6f2eb'],
  ]
  if (answer === '已接受') guests.push(['我', '#ffe7bd'])
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>林沐 邀请你参加</span>
        <Badge tone={waiting ? 'warning' : answer === '已接受' ? 'success' : 'neutral'} role="status">
          {answer}
        </Badge>
      </div>
      <div style={{ ...row, gap: 16 }}>
        <div
          style={{
            width: 56,
            textAlign: 'center',
            border: '1px solid var(--yuani-border)',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              fontSize: 12,
              padding: 3,
              color: 'var(--yuani-primary)',
              background: 'var(--yuani-primary-soft)',
            }}
          >
            6 月
          </div>
          <strong style={{ fontSize: 24, lineHeight: 1.8 }}>18</strong>
        </div>
        <div style={{ display: 'grid', gap: 5 }}>
          <strong style={{ fontSize: 17 }}>产品设计评审</strong>
          <span style={{ ...row, fontSize: 13, color: 'var(--yuani-muted)' }}>
            <Clock3 size={14} />
            14:00 – 15:00
          </span>
          <span style={{ ...row, fontSize: 13, color: 'var(--yuani-muted)' }}>
            <MapPin size={14} />3 楼 · 松间会议室
          </span>
        </div>
      </div>
      <div style={{ ...row, fontSize: 13, color: 'var(--yuani-muted)' }}>
        <div style={{ display: 'flex', paddingLeft: 6 }}>
          {guests.map(([who, color]) => (
            <span
              key={who}
              aria-hidden
              style={{
                display: 'grid',
                placeItems: 'center',
                marginLeft: -6,
                background: color,
                color: 'var(--yuani-text)',
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: '2px solid var(--yuani-surface)',
              }}
            >
              {who}
            </span>
          ))}
        </div>
        {guests.length} 人已接受
      </div>
      <div
        style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 16, justifyContent: 'end' }}
      >
        {waiting ? (
          <>
            <Button variant="secondary" onClick={() => reply('已婉拒')}>
              婉拒
            </Button>
            <Button onClick={() => reply('已接受')}>
              <Check size={16} />
              接受邀请
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={() => reply('待回复')}>
            <Undo2 size={15} />
            重新回复
          </Button>
        )}
      </div>
    </Card>
  )
}
