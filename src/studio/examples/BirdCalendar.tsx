import { useState } from 'react'
import { Bird, LocateFixed } from 'lucide-react'
import { Card, Segmented, CalendarHeatmap, Button, Statistic } from '../../lib/Primitives.tsx'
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

const species = ['白鹭', '灰雁', '黑尾鹬']
const areas = ['浅滩', '南岸', '芦苇荡', '湖心岛']
export default function BirdCalendar() {
  const [speciesName, set] = useState(species[0]),
    [index, pick] = useState(6)
  const s = species.indexOf(speciesName)
  const data = Array.from({ length: 30 }, (_, i) => ({
    date: '2026-04-' + String(i + 1).padStart(2, '0'),
    value: Math.round(
      4 +
        82 * Math.exp(-Math.pow((i - 7 * s - 6) / 4, 2)) +
        14 * Math.sin(i + 4 * s) ** 2 +
        7 * Math.cos(i * 2.2) ** 2,
    ),
    area: areas[(i + s * 2) % 4],
  }))
  const peak = data.reduce((best, item, i) => (item.value > data[best].value ? i : best), 0)
  const current = data[index]
  return (
    <Card style={grid}>
      <div style={row}>
        <Bird size={20} color="#147c77" />
        <strong style={{ marginRight: 'auto' }}>候鸟观察簿</strong>
        <Segmented aria-label="鸟类" options={species} value={speciesName} onChange={set} />
      </div>
      <div style={{ ...panel, color: 'white', background: 'linear-gradient(135deg,#18465d,#20756f)' }}>
        <div style={{ display: 'grid', gap: 7, marginRight: 'auto' }} aria-live="polite">
          <strong>
            {current.area} · {speciesName}
          </strong>
          <span style={{ fontSize: 13, color: '#d1f3eb' }}>4 月 {index + 1} 日观测</span>
        </div>
        <Statistic
          value={current.value}
          duration={450}
          suffix="只"
          valueStyle={{ fontSize: 24, color: '#fff4ce' }}
        />
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.migrant-22{animation:migrant-glide-22 3s ease-in-out 2 alternate}@keyframes migrant-glide-22{from{transform:translate(-3px,3px)}to{transform:translate(6px,-2px)}}}'
          }
        </style>
        <svg aria-hidden width="174" height="71" viewBox="0 0 174 71">
          <circle cx="122" cy="31" r="25" fill="#ffe3a3" />
          <path d="M0 48L22 41 44 46 70 35 122 52 149 41 174 47V68H0Z" fill="#78b4a7" />
          <path d="M0 56Q72 49 115 56T174 54V69H0Z" fill="#1a5665" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={'M' + (101 + i * 6) + ' ' + (56 + i * 4) + 'h' + (29 - 5 * i)}
              stroke="#fff7ce"
              strokeLinecap="round"
            />
          ))}
          {Array.from({ length: 2 + Math.floor(current.value / 10) }, (_, k) => (
            <g
              key={k}
              transform={
                'translate(' +
                (12 + ((k * 31) % 144)) +
                ' ' +
                (12 + ((k * 11) % 28)) +
                ') scale(' +
                (1 - (k % 3) * 0.2) +
                ')'
              }
            >
              <path
                className="migrant-22"
                style={{ animationDelay: -0.31 * k + 's' }}
                d="M-10 -3Q-3 -4 0 2Q3 -5 10 -5Q4 -3 0 6Q-4 0 -10 -3Z"
                fill="#f9ffef"
                stroke="#1c5961"
                strokeWidth=".7"
              />
            </g>
          ))}
        </svg>
      </div>
      <CalendarHeatmap
        data={data}
        aria-label="候鸟每日观测数量"
        selected={index}
        onSelect={pick}
        showValues
        unit=" 只"
        height={288}
        min={0}
        max={110}
        colors={['#eaf7ee', '#93d6bb', '#22978b', '#125265']}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>本月高峰 · 4 月 {peak + 1} 日</span>
        <Button variant="secondary" onClick={() => pick(peak)} disabled={index === peak}>
          <LocateFixed size={14} />
          定位高峰
        </Button>
      </div>
    </Card>
  )
}
