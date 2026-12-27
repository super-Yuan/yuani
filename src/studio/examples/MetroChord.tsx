import { useState } from 'react'
import { ArrowRight, TrainFront } from 'lucide-react'
import { Button, Card, ChordChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 14,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const stations = ['云港', '花园', '东桥', '青街', '湖心', '南山'].map((label, i) => ({
  id: 'abcdef'[i],
  label,
  color: ['#306cc7', '#1a9880', '#e3933a', '#d45673', '#6a62c5', '#3699b9'][i],
}))
const lines = ['ac', 'ab', 'be', 'bd', 'ca', 'cf', 'da', 'dc', 'ec', 'ef', 'fb', 'fd']
const counts = [
  [810, 390, 550, 260, 230, 340, 690, 420, 450, 180, 620, 330],
  [240, 650, 180, 660, 830, 240, 360, 620, 270, 710, 290, 450],
]
export default function MetroChord() {
  const [when, change] = useState('早高峰'),
    [index, pick] = useState(0)
  const morning = when === '早高峰'
  const links = lines.map(([source, target], i) => ({ source, target, value: counts[morning ? 0 : 1][i] }))
  const origin = stations[index]
  const outgoing = links.filter((l) => l.source === origin.id)
  const route = outgoing.reduce((a, b) => (a.value > b.value ? a : b))
  const next = stations.findIndex((s) => s.id === route.target)
  const share = route.value / outgoing.reduce((s, r) => s + r.value, 0)
  return (
    <Card style={grid}>
      <div style={row}>
        <TrainFront size={19} color="#2666b8" />
        <strong style={{ marginRight: 'auto' }}>环线换乘</strong>
        <Segmented options={['早高峰', '晚高峰']} aria-label="客流时段" value={when} onChange={change} />
      </div>
      <div
        style={{
          ...panel,
          background: 'linear-gradient(125deg,#123554,#164065 60%,#1a5770)',
          color: 'white',
        }}
      >
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.metro22-train{animation:metro22-run 3.4s var(--yuani-ease-out) infinite}@keyframes metro22-run{0%{opacity:0;transform:translateX(0)}8%{opacity:1}82%{opacity:1;transform:translateX(116px)}100%{opacity:0;transform:translateX(116px)}}}'
          }
        </style>
        <div style={{ ...grid, gap: 4 }}>
          <span style={{ ...quiet, color: '#b5dbf3' }}>
            最大去向 · {morning ? '07:30 至 09:00' : '17:30 至 19:00'}
          </span>
          <b style={{ ...row, fontSize: 18 }}>
            {origin.label}
            <ArrowRight size={17} />
            {stations[next].label}
          </b>
        </div>
        <svg width={156} viewBox="0 0 156 62" style={{ maxWidth: '100%' }} aria-hidden>
          <g fill="none" strokeWidth="6" strokeLinecap="round">
            <path d="M10 48H35Q41 48 48 41L78 11Q84 5 90 5H133" stroke="#59b9aa" />
            <path d="M71 57L118 10Q123 5 132 5H147" stroke="#fe9989" />
            <path d="M8 31H148" stroke="#ffda86" />
          </g>
          {[18, 58, 97, 134].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy="31"
              r="5.5"
              stroke="#1f456b"
              strokeWidth="2"
              fill={i === 0 ? origin.color : i === 3 ? stations[next].color : '#fff'}
            />
          ))}
          <g className="metro22-train" key={route.source + route.target}>
            <rect x="8" y="25" width="20" height="12" rx="4" fill="#fff" stroke="#143652" strokeWidth="2" />
            <path d="M12 31H24" stroke="#477dac" strokeWidth="4" strokeDasharray="3 2" />
          </g>
        </svg>
      </div>
      <ChordChart
        aria-label="换乘站之间的客流"
        unit=" 人"
        nodes={stations}
        links={links}
        height={289}
        legend={false}
        ringWidth={14}
        gap={5}
        selected={index}
        onSelect={pick}
      />
      <div style={panel}>
        <div>
          <span style={quiet}>
            占{origin.label}出发人数的 {(share * 100).toFixed(1)}%
          </span>
          <Statistic value={route.value} suffix="人" duration={440} valueStyle={{ fontSize: 23 }} />
        </div>
        <Button variant="secondary" onClick={() => pick(next)}>
          追踪下一站 <ArrowRight size={15} />
        </Button>
      </div>
      <span style={quiet}>点外环切换出发站，点弦带跳到箭头指向的车站。</span>
    </Card>
  )
}
