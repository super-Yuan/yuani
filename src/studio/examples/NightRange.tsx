import { useState } from 'react'
import { BellOff, Bell, MoonStar, Sun } from 'lucide-react'
import { Card, Button, Switch, TimePicker } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const work: [string, string] = ['22:30', '07:00']
const rest: [string, string] = ['23:00', '09:30']
function minutes(clock: string) {
  const [h, m] = clock.split(':').map(Number)
  return h * 60 + m
}
export default function NightRange() {
  const [time, setTime] = useState<[string, string] | null>(work)
  const [enabled, toggle] = useState(true)
  const [start, end] = time ?? work
  const total = (minutes(end) - minutes(start) + 1440) % 1440
  const active = enabled && time
  const preset = (next: [string, string]) => {
    setTime(next)
    toggle(true)
  }
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .quiet-schedule{transition:stroke-dasharray .62s var(--yuani-ease-out),stroke-dashoffset .62s var(--yuani-ease-out)}
      .quiet-sky{transition:background-color .42s ease}
      .quiet-moon{transition:translate .54s var(--yuani-ease-out)}
    }
   `}</style>
      <div style={row}>
        {enabled ? (
          <BellOff size={18} color="var(--yuani-primary)" aria-hidden />
        ) : (
          <Bell size={18} aria-hidden />
        )}
        <strong style={{ marginRight: 'auto' }}>夜间静音</strong>
        <Switch aria-label="启用静音" checked={enabled} onChange={(e) => toggle(e.currentTarget.checked)} />
      </div>
      <div
        className="quiet-sky"
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          borderRadius: 14,
          padding: '14px 10px',
          color: '#f7f7ff',
          background: active ? '#20294e' : '#495674',
        }}
      >
        <svg width="138" height="138" viewBox="0 0 140 140" aria-hidden>
          <circle cx="70" cy="70" r="49" fill="#151c3c" stroke="#3b476e" strokeWidth="9" />
          <circle
            cx="70"
            cy="70"
            r="49"
            fill="none"
            stroke="#acd1ff"
            strokeWidth="9"
            className="quiet-schedule"
            pathLength="1440"
            transform="rotate(-90 70 70)"
            strokeDasharray={(active ? total : 0) + ' 1440'}
            strokeDashoffset={-minutes(start)}
          />
          <g fontSize={10} fill="#ced9f7" textAnchor="middle">
            <text x={70} y={11}>
              00
            </text>
            <text x={132} y={73}>
              06
            </text>
            <text x={70} y={136}>
              12
            </text>
            <text x={8} y={73}>
              18
            </text>
          </g>
          <g className="quiet-moon" style={{ translate: active ? '0 0' : '0 16px' }}>
            <circle cx={68} cy={63} r={20} fill="#ffd390" />
            <circle cx={76} cy={55} r={18} fill="#151c3c" />
          </g>
          <g fill="#d1e2ff">
            {[44, 52, 82, 98, 90].map((x, i) => (
              <path
                key={x}
                transform={'translate(' + x + ' ' + [74, 43, 49, 65, 84][i] + ')'}
                d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z"
              />
            ))}
          </g>
          <path fill="#435391" d="M33 91Q48 74 69 86T107 91A42 42 0 0 1 33 91" />
          <path fill="#586da9" d="M39 99Q54 88 73 95T104 95A42 42 0 0 1 39 99" />
        </svg>
        <div role="status" style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <small style={{ color: '#d5ddf8' }}>
            {!enabled ? '静音计划已暂停' : time ? '每日静音时长' : '等待设置时段'}
          </small>
          <strong style={{ fontSize: 22, fontVariantNumeric: 'tabular-nums' }}>
            {active ? Math.floor(total / 60) + ' 小时' + (total % 60 ? ' 30 分' : '') : '—'}
          </strong>
          <span style={{ fontSize: 13, color: '#d5ddf8' }}>
            {active ? (end < start ? '次日 ' : '') + end + ' 恢复提醒' : '接收全部提醒'}
          </span>
        </div>
      </div>
      <div className="yuani-field">
        静音时间
        <TimePicker
          mode="range"
          aria-label="静音时间"
          minuteStep={30}
          allowOvernight
          value={time}
          disabled={!enabled}
          onChange={setTime}
        />
      </div>
      <div style={{ ...row, gap: 8 }}>
        <Button variant="secondary" style={{ flexGrow: 1 }} onClick={() => preset(work)}>
          <MoonStar size={16} aria-hidden />
          工作日预设
        </Button>
        <Button variant="secondary" style={{ flexGrow: 1 }} onClick={() => preset(rest)}>
          <Sun size={16} aria-hidden />
          周末预设
        </Button>
      </div>
    </Card>
  )
}
