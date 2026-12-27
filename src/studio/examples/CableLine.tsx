import { useState } from 'react'
import { CableCar, Sun, CloudSun, Sunset } from 'lucide-react'
import { LineChart, Card, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const times = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
const mountain = { name: '山顶', color: '#326bcd', values: [-4, -2, 1, 3, 4, 1, -2] }
const valley = { name: '山谷', color: '#da773c', values: [6, 9, 14, 16, 17, 13, 10] }
function Valley({ time }: { time: number }) {
  const sunset = time === 0 || time > 4
  const x = 80 + time * 56
  return (
    <svg viewBox="0 0 480 110" aria-hidden style={{ width: '100%', borderRadius: 12, display: 'block' }}>
      <rect className="cable-sky" width="480" height="110" fill={sunset ? '#ffcfa0' : '#b6e5ed'} />
      <circle
        className="cable-sky"
        cx={100 + time * 44}
        cy={22 + Math.pow(time - 3, 2) * 4}
        r="19"
        fill="#fffcdc"
      />
      <path
        fill="#fff"
        opacity=".66"
        d="M13 29Q30 25 34 20Q47 18 56 23Q80 22 84 29ZM218 37Q240 34 243 30T266 31Q288 30 298 37Z"
      />
      <path
        fill={sunset ? '#cc907a' : '#84adcb'}
        className="cable-sky"
        d="M0 75L52 43L72 56L126 24L196 78L254 49L293 75L381 29L480 75V110H0Z"
      />
      <path
        fill="#f5f9f8"
        d="M91 45L126 24L153 45L128 36L115 48L116 38ZM337 52L381 29L419 47L386 41L373 53L375 39Z"
      />
      <path fill="#497788" d="M0 45Q89 61 128 87Q164 66 221 78L280 94Q400 100 480 53V110H0Z" />
      <path
        fill="#1e4852"
        d="M0 71Q81 70 128 105Q170 90 226 100L260 110H0ZM292 110Q370 81 430 89L480 70V110Z"
      />
      {Array.from({ length: 27 }, (_, i) => (
        <path
          key={i}
          d="M0 0h-7l4-7h-3l5-8h-2l3-8 4 8h-2l5 8H4l4 7Z"
          fill="#1e4852"
          transform={
            'translate(' +
            (i < 13 ? i * 9 : 359 + (i - 13) * 10) +
            ' ' +
            (80 + Math.min(i, 26 - i) * 2.4) +
            ') scale(' +
            (0.45 + ((i * 7) % 11) / 11) +
            ')'
          }
        />
      ))}
      <path d="M0 54L480 6" stroke="#203c50" strokeWidth="1.6" />
      <g style={{ transform: 'translate(' + x + 'px,' + (54 - x * 0.1) + 'px)' }} className="cable-pod">
        <path d="M-6 0H6 M0 0V13" stroke="#183442" strokeWidth="3" />
        <rect x="-19" y="11" width="38" height="29" rx="8" fill="#ce4a28" />
        <rect x="-16" y="14" width="32" height="16" rx="4" fill="#fffbe8" />
        <rect x="-14" y="16" width="28" height="12" rx="3" fill="#24495b" />
        <path d="M0 15V29 M-8 35H8" stroke="#fffbe8" strokeWidth="2" />
      </g>
    </svg>
  )
}
export default function CableLine() {
  const [mode, change] = useState('对比')
  const [time, pick] = useState(3)
  const series = mode === '山顶' ? [mountain] : mode === '山谷' ? [valley] : [mountain, valley]
  const Weather = time === 0 || time > 4 ? Sunset : time === 2 || time === 3 ? Sun : CloudSun
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.cable-pod{transition:transform .65s cubic-bezier(.23,1,.32,1)}.cable-sky{transition:cx .65s var(--yuani-ease-out),cy .65s var(--yuani-ease-out),fill .56s}}'
        }
      </style>
      <div style={row}>
        <CableCar size={19} color="#b24b28" />
        <strong style={{ marginRight: 'auto' }}>白松岭缆车</strong>
        <Segmented aria-label="气温测点" value={mode} onChange={change} options={['对比', '山顶', '山谷']} />
      </div>
      <Valley time={time} />
      <div style={row}>
        <Weather size={19} color="#ad601f" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>{times[time]}</strong>
        {series.map((s) => (
          <Statistic
            key={s.name}
            valueStyle={{ fontSize: 20, color: s === valley ? '#a54d14' : '#2354a8' }}
            value={s.values[time]}
            duration={400}
            prefix={s.name}
            suffix="°C"
          />
        ))}
      </div>
      <LineChart
        aria-label="缆车沿线气温"
        height={204}
        labels={times}
        series={series}
        unit="°C"
        selected={time}
        onSelect={pick}
        legend={false}
      />
      <span style={quiet}>点选时刻，或用方向键定位后回车，观察日照和两地温差。</span>
    </Card>
  )
}
