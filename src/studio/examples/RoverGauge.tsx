import { useState } from 'react'
import { Orbit, BatteryCharging } from 'lucide-react'
import { Card, Button, GaugeChart, Slider, Segmented, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const paths = [
  { name: '岩丘', distance: 8, x: 152, y: 48 },
  { name: '环山', distance: 16, x: 306, y: 38 },
  { name: '峡谷', distance: 22, x: 406, y: 61 },
]
export default function RoverGauge() {
  const [name, visit] = useState('环山')
  const [load, carry] = useState(26)
  const [charged, charge] = useState(false)
  const route = paths.find((p) => p.name === name)!
  const energy = charged ? 100 : 78
  const remaining = energy - Math.ceil(route.distance * (1.7 + load * 0.039))
  const ok = remaining >= 20
  return (
    <Card style={stack}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.moon-destination{animation:moon-ping 2s ease-out infinite;transform-box:fill-box;transform-origin:center}.moon-path{animation:moon-track .7s var(--yuani-ease-out)}@keyframes moon-ping{0%{scale:.8;opacity:1}to{scale:3;opacity:0}}@keyframes moon-track{from{stroke-dashoffset:1}}}'
        }
      </style>
      <div style={row}>
        <Orbit size={20} color="#7261bd" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>月面巡游</strong>
        <Badge tone={ok ? 'success' : 'warning'} role="status">
          {ok ? '满足返航余量' : remaining < 0 ? '预计途中耗尽' : '返航余量不足'}
        </Badge>
      </div>
      <svg
        viewBox="0 0 464 106"
        width="100%"
        aria-label={'月面路线 · 目的地' + name}
        role="img"
        style={{ display: 'block', borderRadius: 12 }}
      >
        <rect width="464" height="106" fill="#192844" />
        <circle cx="397" cy="18" r="10" fill="#72cabd" />
        <path d="M389 13Q399 12 402 9L401 14L394 17L391 22Z" fill="#dddff9" />
        {Array.from({ length: 33 }, (_, n) => (
          <circle
            key={n}
            cx={n * 13 + ((n * n) % 16)}
            cy={3 + ((n * 16) % 36)}
            r={n % 4 === 2 ? 1.35 : 0.8}
            fill="#ede9ff"
          />
        ))}
        <path d="M0 47L48 20L112 56L156 42L208 58L284 21L347 54L420 33L464 50V106H0Z" fill="#827fa4" />
        <path d="M0 65Q84 40 134 70L220 61L285 42L360 63L464 52V106H0Z" fill="#adaac7" />
        <path d="M0 93L112 64L145 74L226 62L364 79L464 68V106H0Z" fill="#747297" />
        <path d="M0 82Q111 73 220 93T464 89V106H0Z" fill="#514e7a" />
        <path
          key={name}
          className="moon-path"
          pathLength="1"
          d={'M48 72Q142 76 ' + route.x + ' ' + route.y}
          strokeDasharray="1"
          stroke="#fff6bc"
          strokeWidth="2"
          fill="none"
        />
        {paths.map((p) => (
          <circle
            key={p.name}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={p === route ? '#ffe17a' : '#716999'}
            stroke="#fff"
            strokeWidth={1.8}
          />
        ))}
        <circle
          className="moon-destination"
          stroke="#fff2a6"
          strokeWidth={1.4}
          cx={route.x}
          cy={route.y}
          r="6"
          fill="none"
        />
        <path fill="#fff8cd" d="M34 57H51V64H62V73H34ZM46 42H49V57H46Z" />
        <circle cx="47" cy="42" r="3" fill="#ffcb7c" />
        {[38, 48, 58].map((x) => (
          <circle key={x} cx={x} cy="73" r="5" fill="#283456" />
        ))}
      </svg>
      <Segmented aria-label="目的地" block value={name} onChange={visit} options={paths.map((p) => p.name)} />
      <GaugeChart
        label="返航剩余"
        aria-label="返航预计剩余电量"
        unit="%"
        value={Math.max(0, remaining)}
        goal={20}
        showNeedle={false}
        bands={[
          { to: 20, color: '#dc7444' },
          { to: 100, color: '#7061c5' },
        ]}
        height={200}
      />
      <label className="yuani-field">
        <span style={{ ...row, justifyContent: 'space-between' }}>
          负载 {load} kg<span style={muted}>往返 {route.distance} km</span>
        </span>
        <Slider
          min={0}
          max={50}
          step={2}
          value={load}
          onChange={carry}
          aria-label="探测车负载"
          aria-valuetext={load + ' 千克'}
        />
      </label>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>出发电量 {energy}% · 预留 20%</span>
        <Button variant={charged ? 'secondary' : 'primary'} onClick={() => charge(!charged)}>
          <BatteryCharging size={16} aria-hidden />
          {charged ? '恢复初值' : '模拟充满'}
        </Button>
      </div>
    </Card>
  )
}
