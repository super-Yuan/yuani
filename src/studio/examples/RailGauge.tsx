import { useState } from 'react'
import { TrainFront, CircleStop } from 'lucide-react'
import { Card, GaugeChart, Badge, Button, Slider } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const bands = [
  { to: 90, color: '#138476' },
  { to: 120, color: '#d78925' },
  { to: 160, color: '#e15763' },
]

function CoastalTrain({ speed }: { speed: number }) {
  const moving = speed > 0
  const motion = {
    animationDuration: (moving ? 158 / speed : 1) + 's',
    animationPlayState: moving ? 'running' : 'paused',
  }
  return (
    <svg width="100%" viewBox="0 0 480 88" aria-hidden style={{ display: 'block', borderRadius: 12 }}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.rail-track-19{animation:rail-travel-19 linear infinite}.rail-train-19{transition:transform .65s var(--yuani-ease-out)}@keyframes rail-travel-19{to{transform:translateX(-84px)}}}'
        }
      </style>
      <path fill="#cdedea" d="M0 0H480V88H0Z" />
      <circle cx="383" cy="22" r="16" fill="#fff6c4" />
      <path fill="#93bebe" d="M0 31L44 13L124 39L197 16L251 30L335 41L455 15L480 27V71H0Z" />
      <path fill="#6cb7bf" d="M0 42H480V66H0Z" />
      <path fill="#2c7171" d="M0 30L81 53L33 66H0ZM480 35L406 56L480 61Z" />
      <path
        d="M38 20h43m-27-4h12m203 8h52m-40-4h28M96 52h80m198 2h26m-120-7h50"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path fill="#293c43" d="M0 65H480V88H0Z" />
      <g className="rail-track-19" style={motion}>
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={'translate(' + 84 * i + ')'}>
            <path fill="#749b96" d="M2 65H6V75H2ZM23 65H27V75H23ZM44 65H48V75H44ZM65 65H69V75H65Z" />
            <path fill="#76998e" d="M20 80H40V83H20Z" />
            <path fill="#345c60" d="M40 44H44V65H40Z" />
          </g>
        ))}
      </g>
      <path stroke="#b3d0c6" strokeWidth="2.8" d="M0 66H480" />
      <g className="rail-train-19" style={{ transform: 'translateX(' + ((speed / 160) * 130 - 30) + 'px)' }}>
        <path fill="#1d3c49" d="M82 56H259V64H82Z" />
        <path fill="#fffef0" d="M57 60Q48 59 64 50L88 36H238Q251 36 262 44L283 57Q288 61 270 61Z" />
        <path d="M71 48L91 39H235Q247 39 255 44L261 48Z" fill="#153846" />
        <path
          d="M104 39V48M123 39V48M142 39V48M161 39V48M180 39V48M199 39V48M218 39V48M237 39V48"
          stroke="#fffef0"
          strokeWidth="4"
        />
        <path fill="#e7663d" d="M61 54H275L260 57H58Z" />
        <path
          stroke="#577576"
          strokeWidth="1.5"
          d="M156 36V61M167 36V61M115 35L108 30L120 28H130"
          fill="none"
        />
        <path d="M273 50l23 -8v13l-23-1Z" fill="#ffefc1" opacity={moving ? 0.84 : 0} />
      </g>
    </svg>
  )
}

export default function RailGauge() {
  const [speed, drive] = useState(78)
  const fast = speed > 120
  return (
    <Card style={stack}>
      <div style={row}>
        <TrainFront size={19} color="#187970" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>环湾试车线</strong>
        <Badge role="status" tone={fast ? 'danger' : speed === 0 ? 'neutral' : 'success'}>
          {fast ? '超速 ' + (speed - 120) + ' km/h' : speed === 0 ? '停车' : '运行中'}
        </Badge>
      </div>
      <CoastalTrain speed={speed} />
      <GaugeChart
        aria-label="模拟车速"
        value={speed}
        max={160}
        unit="km/h"
        bands={bands}
        goal={120}
        height={236}
      />
      <div style={{ ...row, justifyContent: 'space-between', ...muted }}>
        <span>模拟驾驶</span>
        <span>限速 120 km/h</span>
      </div>
      <Slider
        aria-label="模拟车速"
        aria-valuetext={speed + ' 千米每小时'}
        value={speed}
        step={2}
        min={0}
        max={160}
        onChange={drive}
      />
      <div style={row}>
        <Button variant="secondary" disabled={speed === 78} onClick={() => drive(78)}>
          巡航
        </Button>
        <Button variant="secondary" disabled={speed === 140} onClick={() => drive(140)}>
          试速
        </Button>
        <Button
          variant={fast ? 'danger' : 'primary'}
          style={{ marginLeft: 'auto' }}
          disabled={speed === 0}
          onClick={() => drive(0)}
        >
          <CircleStop size={16} aria-hidden />
          制动
        </Button>
      </div>
    </Card>
  )
}
