import { useState } from 'react'
import { Theater, Shuffle, RotateCcw } from 'lucide-react'
import { Card, Badge, Button, Radio } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const sections = ['前排', '中排', '后排']
const occupied = new Set([0, 3, 7, 8, 11, 15, 19, 26, 29, 33, 37, 40, 41, 46])
function openSeats(section: number) {
  return [4, 3, 5, 2, 6, 1, 7, 0, 11, 12, 10, 13, 9, 14, 8, 15]
    .map((i) => i + section * 16)
    .filter((i) => !occupied.has(i))
}
const initial = openSeats(1)[0]
const seatName = (seat: number) => Math.floor(seat / 8) + 1 + ' 排 ' + ((seat % 8) + 1) + ' 座'
export default function SeatRadio() {
  const [seat, pick] = useState(initial)
  const section = Math.floor(seat / 16)
  const available = openSeats(section)
  return (
    <Card style={stack}>
      <style>{`
      .yuani-theater-seat{box-sizing:border-box;position:relative;aspect-ratio:1;cursor:pointer;background:var(--yuani-surface);border:1px solid var(--yuani-control-border);border-radius:28% 28% 38% 38%;padding:0;width:100%;max-width:32px;box-shadow:inset 0 -4px #24385712;}
      .yuani-theater-seat:disabled{cursor:not-allowed;background:var(--yuani-border);border-color:transparent;box-shadow:none}
      .yuani-theater-seat:enabled:hover,.yuani-theater-seat[data-in-zone]{background:var(--yuani-primary-soft);border-color:var(--yuani-primary)}
      .yuani-theater-seat:enabled[aria-pressed=true]{border-color:transparent;background:var(--yuani-primary)}
      .yuani-theater-seat[aria-pressed=true]::after{content:'';position:absolute;inset:27% auto auto 28%;width:34%;height:18%;border-left:2px solid white;border-bottom:2px solid white;rotate:-45deg}
      .yuani-theater-seat:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
      @media(prefers-reduced-motion:no-preference){
        .yuani-theater-seat{transition:background-color .28s,border-color .24s,scale .25s var(--yuani-ease-out)}
        .yuani-theater-seat:enabled:hover{scale:1.11}
        .yuani-theater-seat:enabled:active{scale:.9}
        .yuani-theater-seat[aria-pressed=true]{animation:theater-settle .44s var(--yuani-ease-out)}
        @keyframes theater-settle{from{translate:0 -5px;scale:.84}55%{translate:0 1px;scale:1.06}}
      }`}</style>
      <div style={row}>
        <Theater size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>小剧场 · 仲夏夜</strong>
        <Badge tone="primary" role="status">
          {seatName(seat)} · ¥{[160, 120, 80][section]}
        </Badge>
      </div>
      <Radio
        mode="group"
        aria-label="座位区域"
        style={{ justifyContent: 'space-around' }}
        options={sections}
        value={sections[section]}
        onChange={(label) => pick(openSeats(sections.indexOf(label))[0])}
      />
      <div
        style={{
          ...stack,
          gap: 12,
          padding: '12px 10px 16px',
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
        }}
      >
        <svg width="100%" viewBox="0 0 360 50" aria-hidden>
          <path d="M40 26Q180 -5 320 26L310 49Q180 23 50 49Z" fill="var(--yuani-border)" />
          <path
            d="M40 26Q180 -5 320 26"
            fill="none"
            stroke="var(--yuani-control-border)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text fontSize={14} x={180} y={29} textAnchor="middle" fill="var(--yuani-muted)">
            舞　台
          </text>
        </svg>
        <div
          role="group"
          aria-label="座位图"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4,minmax(0,1fr)) 2% repeat(4,minmax(0,1fr))',
            gap: 'clamp(4px,1.4vw,9px)',
            placeItems: 'center',
            width: '100%',
            maxWidth: 336,
            margin: 'auto',
          }}
        >
          {Array.from({ length: 48 }, (_, i) => (
            <button
              type="button"
              className="yuani-theater-seat"
              key={i}
              style={{ gridColumn: i % 8 === 4 ? 6 : undefined }}
              disabled={occupied.has(i)}
              aria-pressed={i === seat}
              aria-label={seatName(i) + (occupied.has(i) ? ' 已占用' : '')}
              data-in-zone={(!occupied.has(i) && Math.floor(i / 16) === section) || undefined}
              tabIndex={i === seat ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]
                if (!step) return
                e.preventDefault()
                let next = i + step
                while (occupied.has(next)) next += step
                const target = e.currentTarget.parentElement?.children[next]
                if (target instanceof HTMLButtonElement) {
                  target.focus()
                  pick(next)
                }
              }}
            />
          ))}
        </div>
        <div style={{ ...row, justifyContent: 'center', fontSize: 12, color: 'var(--yuani-muted)' }}>
          {['已选', '当前区域', '已占用'].map((text, i) => (
            <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                aria-hidden
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: ['var(--yuani-primary)', 'var(--yuani-primary-soft)', 'var(--yuani-border)'][i],
                  border: i === 1 ? '1px solid var(--yuani-primary)' : 'none',
                }}
              />
              {text}
            </span>
          ))}
        </div>
      </div>
      <div style={{ ...row, gap: 8 }}>
        <Button variant="secondary" style={{ flexGrow: 1 }} onClick={() => pick(initial)}>
          <RotateCcw size={15} aria-hidden />
          恢复选座
        </Button>
        <Button
          style={{ flexGrow: 1 }}
          onClick={() => pick(available[(available.indexOf(seat) + 1) % available.length])}
        >
          <Shuffle size={15} aria-hidden />
          换个座位
        </Button>
      </div>
    </Card>
  )
}
