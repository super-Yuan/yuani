import { useId, useState } from 'react'
import { Telescope, CircleCheck, RotateCcw } from 'lucide-react'
import { Button, Card, DatePicker, Typography } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const doors = '2027-08-12T21:30'
const slots = ['2027-08-12T21:30', '2027-08-12T23:45', '2027-08-13T00:30']

export default function VisitDateTime() {
  const id = useId()
  const [when, select] = useState('2027-08-12T22:00')
  const [booked, reserve] = useState(false)
  const progress = (Date.parse(when + 'Z') - Date.parse(doors + 'Z')) / (225 * 60000)
  const label = (when.slice(8, 10) === '12' ? '当晚 ' : '次日 ') + when.slice(-5)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .stargazer-stars{transition:transform .55s var(--yuani-ease-out)}
 .stargazer-ticket{animation:stargazer-reveal .42s var(--yuani-ease-out)}
 @keyframes stargazer-reveal {from{opacity:.3;translate:0 6px;scale:.98}}
 }`}</style>
      <div style={row}>
        <Telescope size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>预约观星</strong>
        <Typography variant="caption" tone="muted">
          北岭天文台
        </Typography>
      </div>
      <div
        style={{
          borderRadius: 12,
          background: '#1e2850',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <svg
          aria-hidden
          viewBox="0 0 400 130"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          style={{ position: 'absolute', inset: 0 }}
        >
          {Array.from({ length: 54 }, (_, i) => (
            <circle
              key={i}
              fill="#f6faff"
              opacity={i % 3 ? 0.6 : 1}
              cx={(i * 104 + 4 * i * i) % 401}
              cy={(i * 37 + 5) % 119}
              r={i % 5 ? 0.75 : 1.4}
            />
          ))}
          <g
            className="stargazer-stars"
            style={{
              transform:
                'translate(' +
                (46 - 100 * progress) +
                'px,' +
                (24 - 30 * Math.sin(progress * Math.PI)) +
                'px)',
            }}
          >
            <path d="M180 46L202 35L232 40L254 25L286 31L299 12L329 18" fill="none" stroke="#b4cbff" />
            {[
              [180, 46],
              [202, 35],
              [232, 40],
              [254, 25],
              [286, 31],
              [299, 12],
              [329, 18],
            ].map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y} r="6" fill="#d1e5ff" opacity=".22" />
                <circle cx={x} cy={y} r="2.5" fill="#fffff1" />
              </g>
            ))}
          </g>
          <path fill="#344779" d="M0 106L85 72L128 97L213 85L248 98L315 67L400 94V130H0Z" />
          <path fill="#101936" d="M0 96L58 86L148 117L206 102L246 124L348 88L400 98V130H0Z" />
          <path fill="#101936" d="M297 109V85A19 19 0 0 1 335 85V109ZM316 74L330 55L336 59L321 78Z" />
          <path stroke="#ffda8f" strokeWidth="3" d="M306 90H324" />
        </svg>
        <div
          style={{
            ...stack,
            gap: 5,
            padding: '25px 18px',
            position: 'relative',
            minHeight: 80,
            alignContent: 'center',
            textShadow: '0 1px 6px #14234b',
          }}
        >
          <strong style={{ fontSize: 20 }}>流星雨之夜</strong>
          <span style={{ fontSize: 13 }}>08.12 — 08.13</span>
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>入场时间</label>
        <DatePicker
          type="datetime"
          id={id}
          aria-label="入场时间"
          value={when}
          onChange={select}
          disabled={booked}
          min={doors}
          max="2027-08-13T01:15"
          clearable={false}
          minuteStep={15}
        />
        <Typography tone="muted" variant="caption">
          21:30 至次日 01:15，每 15 分钟一场。
        </Typography>
      </div>
      {!booked && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
          {slots.map((t) => (
            <Button
              variant={when === t ? 'primary' : 'secondary'}
              key={t}
              style={{ paddingInline: 4, fontVariantNumeric: 'tabular-nums' }}
              aria-pressed={when === t}
              onClick={() => select(t)}
            >
              {t.slice(-5)}
            </Button>
          ))}
        </div>
      )}
      <div role="status">
        {booked ? (
          <div
            className="stargazer-ticket"
            style={{
              ...row,
              padding: 12,
              borderRadius: 10,
              background: 'var(--yuani-success-soft)',
              color: 'var(--yuani-success-text)',
            }}
          >
            <CircleCheck size={17} aria-hidden />
            <strong>模拟预约成功</strong>
            <span>{label} 入场</span>
          </div>
        ) : (
          <Typography tone="muted" variant="caption">
            模拟预约 · 已选{label} 场
          </Typography>
        )}
      </div>
      <Button variant={booked ? 'secondary' : 'primary'} onClick={() => reserve(!booked)}>
        {booked ? (
          <>
            <RotateCcw size={14} aria-hidden />
            重新预约
          </>
        ) : (
          '确认预约'
        )}
      </Button>
    </Card>
  )
}
