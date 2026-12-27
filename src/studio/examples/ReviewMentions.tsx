import { useState } from 'react'
import { MessageCircle, Send, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Avatar, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const people = ['林沐', '唐果', '何野'].map((value, i) => ({
  value,
  description: ['插画', '视觉设计', '内容策划'][i],
  icon: <Avatar name={value} size={30} tone={i === 1 ? 'success' : 'primary'} />,
}))

export default function ReviewMentions() {
  const [text, write] = useState('')
  const [posted, publish] = useState(false)
  const members = people.filter((p) => text.includes('@' + p.value))
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
     .review-mention-entry{animation:review-mention-rise var(--yuani-duration-slow) var(--yuani-ease-out)}
     @keyframes review-mention-rise{from{opacity:.15;translate:0 6px}}
    }
  `}</style>
      <div style={row}>
        <MessageCircle size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>插画评审</strong>
        <Badge tone={posted ? 'success' : 'primary'} role="status">
          {posted ? '已发布' : '本地草稿'}
        </Badge>
      </div>
      <div style={{ ...row, flexWrap: 'nowrap', alignItems: 'flex-start', gap: 12 }}>
        <Avatar name="何野" tone="success" size={34} />
        <div
          style={{
            ...stack,
            gap: 6,
            padding: 12,
            background: 'var(--yuani-canvas)',
            borderRadius: '4px 14px 14px',
          }}
        >
          <span style={muted}>何野 · 策划</span>
          <span>封面的两版草图都到了，谁来看看配色？</span>
        </div>
      </div>
      {posted ? (
        <div
          className="review-mention-entry"
          style={{
            ...stack,
            justifySelf: 'end',
            padding: 14,
            gap: 6,
            background: 'var(--yuani-primary-soft)',
            borderRadius: '14px 4px 14px 14px',
          }}
        >
          <span style={muted}>我 · 仅本页可见</span>
          <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {text
              .trim()
              .split(/(@林沐|@唐果|@何野)/)
              .map((part, i) =>
                i % 2 ? (
                  <strong key={i} style={{ color: 'var(--yuani-primary)' }}>
                    {part}
                  </strong>
                ) : (
                  part
                ),
              )}
          </span>
        </div>
      ) : (
        <div className="yuani-field">
          <div className="yuani-field-heading">
            评审留言<span style={muted}>{text.length} / 120</span>
          </div>
          <Input
            mode="mentions"
            aria-label="评审留言"
            placeholder="输入 @ 选择评审人"
            value={text}
            onChange={write}
            options={people}
            maxLength={120}
          />
        </div>
      )}
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span role="status" style={muted}>
          {members.length ? '提及 ' + members.map((p) => p.value).join('、') : '仅作演示，不发送通知'}
        </span>
        {posted ? (
          <Button variant="secondary" onClick={() => publish(false)}>
            <RotateCcw size={15} aria-hidden />
            撤回修改
          </Button>
        ) : (
          <Button onClick={() => publish(true)} disabled={!text.trim()}>
            <Send size={15} aria-hidden />
            发布留言
          </Button>
        )}
      </div>
    </Card>
  )
}
