import { useState } from 'react'
import { Waves, ArrowUpToLine } from 'lucide-react'
import {
  Button,
  Card,
  MapChart,
  Segmented,
  Statistic,
  harborMap,
  harborPorts,
} from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const hours = ['06 时', '12 时', '18 时']
const levels = [
  [84, 72, 43, 55, 91, 27],
  [162, 146, 95, 116, 134, 77],
  [61, 47, 55, 40, 60, 68],
]
export default function TideMapView() {
  const [hour, setHour] = useState(hours[1])
  const [selected, pick] = useState(0)
  const data = harborPorts.map(({ id, label }, i) => ({ id, label, value: levels[hours.indexOf(hour)][i] }))
  const peak = Math.max(...data.map((d) => d.value))
  const current = data[selected]
  return (
    <Card style={grid}>
      <div style={row}>
        <Waves color="#146bb6" size={20} />
        <strong style={{ marginRight: 'auto' }}>潮汐测站</strong>
        <Segmented aria-label="测量时间" options={hours} value={hour} onChange={setHour} />
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          background: 'linear-gradient(115deg,#edf8fd,#d3edff)',
          padding: '12px 16px',
          borderRadius: 14,
        }}
      >
        <div>
          <span style={{ fontSize: 13, color: '#195975' }}>
            {current.label} · {hour}潮位
          </span>
          <Statistic
            value={current.value}
            suffix=" cm"
            duration={440}
            valueStyle={{ color: '#114c83', fontSize: 26 }}
          />
        </div>
        <svg viewBox="0 0 144 70" width="144" style={{ maxWidth: '100%' }} aria-hidden>
          <circle cx="109" cy="19" r="12" fill="#ffbe65" />
          <path d="M0 58L24 28L53 42L94 24L123 48L144 31V70H0Z" fill="#93ccde" />
          <path d="M28 59L31 14H39L42 59Z" fill="#fff" />
          <path d="M28 14L35 6L42 14Z M30 21H40V25H30Z M29 31H41V35H29Z" fill="#cf5355" />
          <g
            style={{
              transform: 'translateY(' + (61 - current.value * 0.15) + 'px)',
              transition: 'transform var(--yuani-duration-slow) var(--yuani-ease-out)',
            }}
          >
            <path d="M0 0Q18 6 36 0T72 0T108 0T144 0V70H0Z" fill="#2c94cd" />
            <path d="M0 9Q22 1 44 9T92 9T144 9V70H0Z" fill="#1965aa" />
          </g>
        </svg>
      </div>
      <MapChart
        aria-label="群岛潮位分布"
        unit=" cm"
        geo={harborMap}
        height={254}
        showValues
        data={data}
        selected={selected}
        onSelect={pick}
      />
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 160px' }}>模拟群岛 · 选择岛屿查看读数，按时刻比较潮位。</span>
        <Button variant="secondary" onClick={() => pick(data.findIndex((d) => d.value === peak))}>
          <ArrowUpToLine size={15} />
          定位最高潮位
        </Button>
      </div>
    </Card>
  )
}
