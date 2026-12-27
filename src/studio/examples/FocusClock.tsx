import { useId, useState } from 'react'
import { Timer } from 'lucide-react'
import { Badge, Button, Card, TimePicker } from '../../lib/Primitives.tsx'

// Matrix interpolation lets either hand take the short way around midnight.
function hand(turns: number) {
  const angle = turns * 2 * Math.PI
  const x = Math.cos(angle)
  const y = Math.sin(angle)
  return { transformOrigin: '40px 40px', transform: `matrix(${x},${y},${-y},${x},0,0)` }
}

export default function FocusClock() {
  const id = useId()
  const [start, setStart] = useState('23:30')
  const [length, setLength] = useState(45)
  const finish = Number(start.slice(0, 2)) * 60 + Number(start.slice(-2)) + length
  const time =
    String(Math.floor(finish / 60) % 24).padStart(2, '0') + ':' + String(finish % 60).padStart(2, '0')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`@media (prefers-reduced-motion:no-preference){
        .focus-dial line {transition: transform .48s var(--yuani-ease-out)}
        .focus-dial {transition: background-color .4s}
      }`}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Timer size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>专注时段</strong>
      </div>
      <div
        className="focus-dial"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          justifyContent: 'center',
          padding: 16,
          borderRadius: 12,
          background: finish >= 1440 ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
        }}
      >
        <svg aria-hidden width="76" height="76" viewBox="0 0 80 80" style={{ flexShrink: 0 }}>
          <circle cx="40" cy="40" r="39" fill="var(--yuani-surface)" stroke="var(--yuani-border)" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M40 7v4"
              stroke="var(--yuani-muted)"
              strokeWidth="1.5"
              strokeLinecap="round"
              transform={'rotate(' + i * 30 + ' 40 40)'}
            />
          ))}
          <line
            x1="40"
            y1="40"
            x2="40"
            y2="23"
            strokeWidth="4"
            stroke="var(--yuani-text)"
            strokeLinecap="round"
            style={hand(finish / 720)}
          />
          <line
            x1="40"
            y1="40"
            x2="40"
            y2="16"
            strokeWidth="3"
            stroke="var(--yuani-primary)"
            strokeLinecap="round"
            style={hand(finish / 60)}
          />
          <circle cx="40" cy="40" r="3.5" fill="var(--yuani-primary)" />
        </svg>
        <div role="status" style={{ display: 'grid', gap: 4 }}>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>预计结束</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 24, fontVariantNumeric: 'tabular-nums' }}>{time}</strong>
            <Badge tone="primary">{finish >= 1440 ? '次日' : '当日'}</Badge>
          </div>
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>开始时间</label>
        <TimePicker
          id={id}
          aria-label="专注开始时间"
          value={start}
          minuteStep={5}
          clearable={false}
          onChange={setStart}
        />
      </div>
      <div className="yuani-field">
        <span>专注时长</span>
        <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>
          {[25, 45, 90].map((n) => (
            <Button
              key={n}
              style={{ paddingInline: 2, fontSize: 13 }}
              aria-pressed={n === length}
              variant={n === length ? 'primary' : 'secondary'}
              onClick={() => setLength(n)}
            >
              {n} 分钟
            </Button>
          ))}
        </div>
      </div>
    </Card>
  )
}
