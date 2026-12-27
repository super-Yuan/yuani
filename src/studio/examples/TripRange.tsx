import { useId, useState } from 'react'
import { MapPin, Moon } from 'lucide-react'
import { Badge, Button, Card, DatePicker } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const plans = [
  { label: '周末两天', dates: ['2026-07-18', '2026-07-19'] },
  { label: '跨月一周', dates: ['2026-07-29', '2026-08-04'] },
] as const

export default function TripRange() {
  const id = useId()
  const [dates, setDates] = useState<readonly [string, string] | null>(['2026-07-18', '2026-07-21'])
  const nights = dates ? (Date.parse(dates[1]) - Date.parse(dates[0])) / 86400000 : 0
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <MapPin size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>泸沽湖湖畔营地</strong>
        <Badge tone="primary">夏季开放</Badge>
      </div>
      <svg viewBox="0 0 520 132" width="100%" style={{ display: 'block', borderRadius: 10 }} aria-hidden>
        <defs>
          <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#92caef" />
            <stop offset=".68" stopColor="#fff4d7" />
            <stop offset=".7" stopColor="#a4deda" />
            <stop offset="1" stopColor="#66b3c8" />
          </linearGradient>
        </defs>
        <rect width="520" height="132" fill={'url(#' + id + 'sky)'} />
        <circle cx="357" cy="44" r="26" fill="#fff6c8" />
        <path d="M0 41 50 68 128 24 197 56 244 45 312 74 371 57 407 71 493 26 520 46V91H0Z" fill="#8bb6cf" />
        <path d="m0 50 48 7 49 23 100-25 112 36H0Zm520-1 0 45-184-2 80-21 18 1Z" fill="#4d91ac" />
        <path d="M0 51 72 79 142 91H0Zm520 11-61 24-67 5h128Z" fill="#31758f" />
        <g fill="none" stroke="#fff6cc" strokeWidth="2" strokeLinecap="round">
          <path d="M330 94h51m-34 5h21m-38 7h31m-13 5h25m-19 7h16M178 103h17m39 11h22m193-13h28" />
        </g>
        <path fill="#356761" d="M0 104Q118 102 247 132H0Z" />
        <path fill="#194d53" d="m20 57-17 35h8L0 116h40L30 92h7Zm32 22L39 105h6l-8 15h29l-7-15h6Z" />
        <path fill="#ffbc58" d="m84 115 28-35 47 3 24 39Z" />
        <path fill="#ffe8a8" d="m84 115 28-35 22 39Z" />
        <path fill="#855647" d="m98 116 13-22 11 24Z" />
        <path fill="#fffcf4" d="m286 101 12-20v20Zm15-16v16h9Z" />
        <path fill="#265277" d="m282 103 32 0-6 4h-19Z" />
      </svg>
      <div className="yuani-field">
        <label htmlFor={id}>出发与返程</label>
        <DatePicker
          type="daterange"
          id={id}
          min="2026-07-01"
          max="2026-08-31"
          value={dates}
          onChange={setDates}
          placeholder="选择行程日期"
        />
      </div>
      <div style={row}>
        {plans.map((plan) => (
          <Button
            key={plan.label}
            variant={dates?.join() === plan.dates.join() ? 'primary' : 'secondary'}
            aria-pressed={dates?.join() === plan.dates.join()}
            onClick={() => setDates(plan.dates)}
          >
            {plan.label}
          </Button>
        ))}
      </div>
      <div role="status" style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 16 }}>
        <Moon size={16} color="var(--yuani-muted)" aria-hidden />
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13, marginInlineEnd: 'auto' }}>
          营位 ¥480 / 晚
        </span>
        {dates ? (
          <>
            <span>
              {nights + 1} 天 {nights} 晚
            </span>
            <strong style={{ fontSize: 18 }}>¥{(nights * 480).toLocaleString('zh-CN')}</strong>
          </>
        ) : (
          '请选择日期'
        )}
      </div>
    </Card>
  )
}
