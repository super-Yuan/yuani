import { useState } from 'react'
import { Orbit, ScanSearch } from 'lucide-react'
import { Card, BubbleChart, Segmented, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  justifyContent: 'space-between',
  background: 'var(--yuani-canvas)',
  padding: '14px 16px',
  borderRadius: 12,
}

const systems = [
  [
    { label: '霁蓝', x: 62, y: 136, size: 2.7, color: '#4683de' },
    { label: '流萤', x: 128, y: 74, size: 1.1, color: '#b97929' },
    { label: '雾海', x: 214, y: 24, size: 7.8, color: '#19a2a5' },
    { label: '赤岩', x: 296, y: 63, size: 4.5, color: '#cf704e' },
    { label: '寒露', x: 319, y: -65, size: 2.8, color: '#6881c8' },
    { label: '星环', x: 425, y: -32, size: 9.6, color: '#915cd3' },
  ],
  [
    { label: '白昼', x: 35, y: 82, size: 4.4, color: '#708cd3' },
    { label: '星屿', x: 179, y: 140, size: 3.6, color: '#b264b2' },
    { label: '金砂', x: 158, y: 20, size: 11.5, color: '#e6a336' },
    { label: '碧空', x: 294, y: 54, size: 8.2, color: '#19a2a5' },
    { label: '苍梧', x: 346, y: -50, size: 5.4, color: '#6287eb' },
    { label: '夕岚', x: 456, y: -112, size: 1.9, color: '#9565c3' },
  ],
]
export default function PlanetBubbles() {
  const [system, choose] = useState('蓝鲸系')
  const [index, pick] = useState(2)
  const data = systems[system === '蓝鲸系' ? 0 : 1]
  const point = data[index]
  const largest = data.reduce((m, p, i) => (p.size > data[m].size ? i : m), 0)
  const radius = 25 + point.x / 13
  return (
    <Card style={stack}>
      <div style={row}>
        <Orbit size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>行星图鉴</strong>
        <Segmented aria-label="模拟星系" options={['蓝鲸系', '长河系']} value={system} onChange={choose} />
      </div>
      <div
        style={{
          ...panel,
          color: 'white',
          background: 'radial-gradient(circle at 22% 20%,#30477e,#182753 48%,#112044)',
        }}
      >
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.planet-orbit-21,.planet-orbit-21 ellipse{transform-origin:72px 46px;animation:planet-turn-21 linear}.planet-orbit-21 ellipse{transform-box:fill-box;transform-origin:center;animation-duration:inherit;animation-direction:reverse}@keyframes planet-turn-21{to{transform:rotate(360deg)}}}'
          }
        </style>
        <svg aria-hidden width={144} height={92} viewBox="0 0 144 92">
          {Array.from({ length: 26 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 31) % 144}
              cy={(i * i * 19) % 91}
              r={i % 3 === 0 ? 1 : 0.6}
              fill="white"
              opacity=".62"
            />
          ))}
          <g transform="rotate(-16 72 46)">
            <circle cx="72" cy="46" r="17" fill="#ffca6b" opacity=".15" />
            <circle cx="72" cy="46" r="9" fill="#ffd179" />
            <ellipse
              rx={radius}
              ry={radius * 0.54}
              cx="72"
              cy="46"
              stroke="#b4d1ff"
              strokeOpacity=".65"
              fill="none"
            />
            <g transform="translate(0 21.16) scale(1 .54)">
              <g
                key={point.label}
                className="planet-orbit-21"
                style={{ animationDuration: 2.8 + point.x / 220 + 's' }}
              >
                <ellipse
                  cx={72 + radius}
                  cy={46}
                  rx="7"
                  ry={7 / 0.54}
                  fill={point.color}
                  stroke="white"
                  strokeWidth="1.5"
                />
              </g>
            </g>
          </g>
        </svg>
        <div style={{ display: 'grid', gap: 6, marginRight: 'auto' }} aria-live="polite">
          <strong>
            {point.label} · {point.size} 倍地球体积
          </strong>
          <span style={{ fontSize: 13, color: '#d1e4ff' }}>
            公转 {point.x} 天 · {point.y} °C
          </span>
        </div>
      </div>
      <BubbleChart
        aria-label="行星公转周期、温度与体积"
        data={data}
        selected={index}
        onSelect={pick}
        xLabel="公转周期"
        xUnit=" 天"
        yLabel="表面温度"
        unit=" °C"
        sizeLabel="体积"
        sizeUnit=" 倍地球"
        maxRadius={29}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>模拟星系 · 选择气泡查看轨道示意</span>
        <Button variant="secondary" disabled={index === largest} onClick={() => pick(largest)}>
          <ScanSearch size={15} />
          定位最大行星
        </Button>
      </div>
    </Card>
  )
}
