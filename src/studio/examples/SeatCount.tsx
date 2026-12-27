import { useId, useState } from 'react'
import { Armchair, Check, Users } from 'lucide-react'
import { Badge, Button, Card, NumberInput } from '../../lib/Primitives.tsx'

export default function SeatCount() {
  const id = useId()
  const [count, setCount] = useState<number | null>(3)
  const [confirmed, setConfirmed] = useState(false)
  const remaining = 8 - (count ?? 0)
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
        @media (prefers-reduced-motion:no-preference) {
          .workshop-seating > span {
            transition: transform .32s var(--yuani-ease-out), background-color .24s, color .24s;
          }
        }
      `}</style>
      <div style={row}>
        <Users size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>插画工作坊</strong>
        <Badge tone={confirmed ? 'success' : 'primary'}>{confirmed ? '已预约' : '周六 14:00'}</Badge>
      </div>
      <div
        style={{ display: 'grid', gap: 12, background: 'var(--yuani-canvas)', padding: 14, borderRadius: 10 }}
      >
        <div
          className="workshop-seating"
          aria-hidden
          style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(6, minmax(0,1fr))' }}
        >
          {Array.from({ length: 12 }, (_, i) => {
            const chosen = i >= 4 && i < 4 + (count ?? 0)
            return (
              <span
                key={i}
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 7,
                  height: 34,
                  background: chosen
                    ? 'var(--yuani-primary)'
                    : i < 4
                      ? 'var(--yuani-border)'
                      : 'var(--yuani-surface)',
                  color: chosen ? 'var(--yuani-on-primary)' : 'var(--yuani-muted)',
                  transform: chosen ? 'translateY(-2px)' : 'none',
                }}
              >
                <Armchair size={17} />
              </span>
            )
          })}
        </div>
        <div
          aria-live="polite"
          style={{ ...row, justifyContent: 'space-between', fontSize: 12, color: 'var(--yuani-muted)' }}
        >
          <span>已占 4 席</span>
          <strong style={{ color: 'var(--yuani-primary)' }}>本次 {count ?? 0} 席</strong>
          <span>剩余 {remaining} 席</span>
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>预约人数</label>
        <NumberInput
          id={id}
          aria-label="预约人数"
          readOnly={confirmed}
          placeholder="1 至 8"
          min={1}
          max={8}
          value={count}
          onChange={setCount}
          suffix="人"
        />
      </div>
      <Button
        disabled={count === null}
        variant={confirmed ? 'secondary' : 'primary'}
        onClick={() => setConfirmed(!confirmed)}
      >
        {!confirmed && <Check size={16} aria-hidden />}
        {confirmed ? '修改预约' : '确认预约'}
      </Button>
    </Card>
  )
}
