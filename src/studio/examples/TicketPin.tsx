import { useId, useState } from 'react'
import { Ticket, RotateCcw, CircleCheck } from 'lucide-react'
import { Card, Button, Input } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function TicketPin() {
  const [code, change] = useState('')
  const [issued, set] = useState(false)
  const [error, warn] = useState(false)
  const id = useId()
  function issue() {
    if (code.length !== 6) return
    if (code !== '624819') {
      warn(true)
      return
    }
    change('')
    set(true)
  }
  return (
    <Card style={{ ...stack, gap: 18 }}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .ticket-pin-issued{animation:ticket-pin-stamp .42s cubic-bezier(.22,1.42,.4,1) both}
 @keyframes ticket-pin-stamp{from{opacity:0;translate:0 -7px;scale:1.05}}
 }
 `}</style>
      <div style={row}>
        <Ticket size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>取票凭证</strong>
        <span style={muted}>本地演示</span>
      </div>
      <div
        style={{
          background: '#22295e',
          color: 'white',
          borderRadius: 12,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div style={{ padding: 18, position: 'relative', overflow: 'hidden' }}>
          <svg
            width="150"
            height="130"
            viewBox="0 0 150 130"
            aria-hidden
            style={{ position: 'absolute', top: -23, right: -39 }}
          >
            <circle cx="80" cy="70" r="64" fill="#fbad79" />
            {[58, 53, 48, 38, 33, 29].map((r) => (
              <circle
                key={r}
                cx={80}
                cy={70}
                r={r}
                fill="none"
                stroke="#b6494b"
                strokeWidth={1.3}
                opacity=".65"
              />
            ))}
            <path
              d="m80 70-58-26a64 64 0 0 1 32-33Zm0 0 59 26a64 64 0 0 1-32 33Z"
              fill="#fff1c4"
              opacity=".38"
            />
            <circle cx="80" cy="70" r="22" fill="#cf5653" />
            <circle cx="80" cy="70" r="6" fill="#22295e" />
          </svg>
          <div style={{ position: 'relative', display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: 18 }}>落日爵士夜</strong>
            <span style={{ fontSize: 12, color: '#dce2ff' }}>河岸剧场 · 19:30</span>
          </div>
        </div>
        <div
          style={{
            ...row,
            borderTop: '1px dashed #9099c4',
            padding: '14px 18px',
            justifyContent: 'space-between',
            fontSize: 13,
          }}
        >
          <span>{issued ? '一楼 · 07 排 12 座' : '单人票 · 待领取'}</span>
          {issued ? (
            <strong className="ticket-pin-issued" style={{ ...row, gap: 4, color: '#a7f3d3' }}>
              <CircleCheck size={15} aria-hidden />
              已取票
            </strong>
          ) : (
            <strong>12 月 28 日</strong>
          )}
        </div>
      </div>
      {issued ? (
        <Button variant="secondary" onClick={() => set(false)}>
          <RotateCcw size={16} aria-hidden />
          重新体验
        </Button>
      ) : (
        <>
          <div className="yuani-field">
            取票码
            <Input
              mode="pin"
              aria-label="取票码"
              aria-describedby={id}
              aria-invalid={error}
              autoComplete="off"
              value={code}
              onChange={(v) => {
                change(v)
                warn(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') issue()
              }}
            />
          </div>
          <div
            id={id}
            style={{ ...muted, color: error ? 'var(--yuani-danger-text)' : muted.color }}
            role="status"
          >
            {error ? '取票码不符，请重试。' : '请勿输入真实验证码。'} 示例码 <strong>624819</strong>
          </div>
          <Button disabled={code.length !== 6} onClick={issue}>
            领取票根
          </Button>
        </>
      )}
    </Card>
  )
}
