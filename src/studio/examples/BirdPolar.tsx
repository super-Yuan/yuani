import { useState } from 'react'
import { Bird, ScanSearch } from 'lucide-react'
import { Button, Card, PolarChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const labels = Array.from({ length: 12 }, (_, i) => String(i * 2).padStart(2, '0') + '时')
const birds = ['白头鹎', '乌鸫']
const colors = ['#128575', '#dd7237']
const field = {
  春季: [
    [2, 3, 10, 48, 37, 23, 17, 20, 28, 34, 8, 3],
    [4, 5, 28, 35, 29, 15, 9, 15, 24, 36, 13, 5],
  ],
  夏季: [
    [3, 3, 18, 35, 30, 14, 12, 16, 30, 44, 18, 6],
    [6, 8, 36, 42, 17, 8, 6, 8, 18, 41, 12, 6],
  ],
  秋季: [
    [1, 2, 3, 29, 36, 32, 24, 19, 27, 18, 4, 1],
    [2, 2, 13, 21, 26, 24, 15, 8, 10, 11, 7, 2],
  ],
}
export default function BirdPolar() {
  const [season, choose] = useState<keyof typeof field>('春季'),
    [hour, pick] = useState(3)
  const counts = field[season],
    sum = counts[0].map((n, i) => n + counts[1][i])
  const peak = sum.indexOf(Math.max(...sum))
  const night = hour < 3 || hour > 9
  return (
    <Card style={grid}>
      <div style={row}>
        <Bird size={19} color={colors[0]} />
        <strong style={{ marginRight: 'auto' }}>林间听音站</strong>
        <Segmented
          options={Object.keys(field)}
          value={season}
          aria-label="采样季节"
          onChange={(v) => choose(v as keyof typeof field)}
        />
      </div>
      <div style={panel}>
        <div style={{ ...row, flex: '1 1 210px' }}>
          <svg
            aria-hidden
            viewBox="0 0 130 80"
            width="118"
            style={{ borderRadius: 11, background: night ? '#284575' : '#ffdbb4', maxWidth: '47%' }}
            className="bird-sky22"
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.bird-sky22,.bird-sky22 circle{transition:background .6s,fill .6s,cx .55s,cy .55s}.bird-wing22{animation:bird-wing22 3s ease-in-out alternate infinite}@keyframes bird-wing22{to{transform:translate(-6px,3px)}}}'
              }
            </style>
            <circle
              cx={night ? 102 : 20 + (hour - 3) * 14}
              cy={night ? 18 : 19 + (hour - 6) ** 2 * 2.4}
              r="12"
              fill={night ? '#fff7da' : '#fff9cd'}
            />
            <path d="M0 42Q21 23 55 48T130 35V80H0Z" fill="#87bfa7" />
            <path d="M0 59Q33 74 72 47T130 45V80H0Z" fill="#358e82" />
            <path d="M0 57Q29 44 71 65T130 60V80H0Z" fill="#184d5f" />
            <g
              className="bird-wing22"
              stroke={night ? '#ffe8d5' : '#324654'}
              fill="none"
              strokeLinecap="round"
              strokeWidth="1.7"
            >
              <path d="M24 18q5-1 7 4q1-5 6-6M43 14q4-1 5 3q1-4 5-4" />
              {sum[hour] > 35 && <path d="M53 29q6-2 8 3q1-6 6-7M37 27q3 0 5 3q1-4 4-4" />}
            </g>
          </svg>
          <div>
            <span style={quiet}>
              {season} · {labels[hour]}
            </span>
            <Statistic value={sum[hour]} suffix="次" valueStyle={{ fontSize: 23 }} duration={420} />
          </div>
        </div>
        <Button variant="secondary" disabled={peak === hour} onClick={() => pick(peak)}>
          <ScanSearch size={15} />
          {peak === hour ? '当前为高峰' : '定位高峰'}
        </Button>
      </div>
      <PolarChart
        labels={labels}
        height={300}
        aria-label="两种鸟的全天鸣唱次数"
        mode="bar"
        innerRadius={0.22}
        max={50}
        levels={5}
        series={counts.map((values, i) => ({ name: birds[i], color: colors[i], values }))}
        selected={hour}
        onSelect={pick}
        unit=" 次"
      />
      <span style={quiet}>每两小时采样一次，按顺时针读数。高峰按两种鸟的总鸣唱次数确定。</span>
    </Card>
  )
}
