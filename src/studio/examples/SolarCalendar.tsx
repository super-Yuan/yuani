import { useState } from 'react'
import { Sun, SunMedium } from 'lucide-react'
import { Card, Segmented, CalendarHeatmap, Slider } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const seasons = ['4 月', '5 月', '6 月']
export default function SolarCalendar() {
  const [month, set] = useState(seasons[0]),
    [index, pick] = useState(4),
    [goal, adjust] = useState(24)
  const m = seasons.indexOf(month)
  const data = Array.from({ length: m === 1 ? 31 : 30 }, (_, i) => {
    const hours = +(5.5 + m * 0.65 + 2 * Math.sin(i * 0.5 + m * 4) + 1.7 * Math.cos(i * 2.9 - m)).toFixed(1)
    return {
      date: '2026-0' + (m + 4) + '-' + String(i + 1).padStart(2, '0'),
      hours,
      value: Math.round(hours * (3.75 + 0.55 * Math.sin(i * 3.5))),
    }
  })
  const day = data[index],
    met = data.filter((r) => r.value >= goal).length
  return (
    <Card style={grid}>
      <div style={row}>
        <Sun size={19} color="#ab6118" />
        <strong style={{ marginRight: 'auto' }}>屋顶发电</strong>
        <Segmented
          aria-label="发电月份"
          options={seasons}
          value={month}
          onChange={(v) => {
            set(v)
            pick(Math.min(29, index))
          }}
        />
      </div>
      <CalendarHeatmap
        data={data}
        aria-label="屋顶光伏日发电量"
        selected={index}
        onSelect={pick}
        min={0}
        max={52}
        height={282}
        weekStart={0}
        unit=" kWh"
        colors={['#fff6d3', '#ffd377', '#e67835', '#9b313f']}
      />
      <div style={{ ...panel, background: 'linear-gradient(105deg,#fff6de,#fff0cd)', color: '#754219' }}>
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.roof-sun-22{transition:transform .56s var(--yuani-ease-out)}.roof-panel-22{transition:opacity .35s}}'
          }
        </style>
        <svg aria-hidden width="154" height="76" viewBox="0 0 154 76">
          <path d="M6 46Q77 -31 148 46" fill="none" stroke="#cd8d4d" strokeWidth="1" strokeDasharray="3 4" />
          <g
            className="roof-sun-22"
            style={{ transform: 'translate(' + (7 + day.hours * 12) + 'px,' + (43 - day.hours * 3) + 'px)' }}
          >
            <circle r="14" fill="#fad587" />
            <circle r="9" fill="#f49c2b" />
          </g>
          <path d="M17 60V72H145V60L133 37H29Z" fill="#c08661" />
          <path d="M6 62H148L133 35H21Z" fill="#704538" />
          <g transform="translate(26 38) skewX(-28) scale(1 .72)">
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={(i % 6) * 17.5}
                y={Math.floor(i / 6) * 15}
                width="16.5"
                height="14"
                rx="1.5"
                fill="#91dcfa"
                opacity={i < day.value / 4 ? 0.95 : 0.38}
                className="roof-panel-22"
              />
            ))}
          </g>
        </svg>
        <div style={{ display: 'grid', gap: 7, marginRight: 'auto' }} aria-live="polite">
          <strong>
            {m + 4} 月 {index + 1} 日 · {day.value} kWh
          </strong>
          <span style={{ ...row, fontSize: 13 }}>
            <SunMedium size={16} />
            日照 {day.hours.toFixed(1)} 小时 · {day.value >= goal ? '已达标' : '未达标'}
          </span>
        </div>
      </div>
      <div style={{ ...grid, gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>达标线 · {goal} kWh</strong>
          <span style={quiet} aria-live="polite">
            {met} / {data.length} 天达标
          </span>
        </div>
        <Slider aria-label="日发电量达标线" value={goal} min={8} max={40} step={1} onChange={adjust} />
      </div>
    </Card>
  )
}
