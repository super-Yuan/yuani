import { useState } from 'react'
import { Waves, RotateCcw } from 'lucide-react'
import { Button, Card, Slider, SankeyChart, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'snow', label: '雪融水', color: '#4389e1' },
  { id: 'lake', label: '水库', color: '#5257ce' },
  { id: 'north', label: '北渠', color: '#119398' },
  { id: 'south', label: '南渠', color: '#1579b9' },
  { id: 'field', label: '稻田', color: '#2c9e68' },
  { id: 'garden', label: '果园', color: '#e2811c' },
  { id: 'pond', label: '湿地', color: '#789152' },
]
export default function RiverSankey() {
  const [split, change] = useState(60)
  const [selected, pick] = useState(4)
  const north = 8 * split,
    south = 800 - north
  const links = [
    { source: 'snow', target: 'north', value: split * 3 },
    { source: 'snow', target: 'south', value: (100 - split) * 3 },
    { source: 'lake', target: 'north', value: split * 5 },
    { source: 'lake', target: 'south', value: (100 - split) * 5 },
    { source: 'north', target: 'field', value: north * 0.75 },
    { source: 'north', target: 'garden', value: north * 0.25 },
    { source: 'south', target: 'garden', value: south * 0.5 },
    { source: 'south', target: 'pond', value: south * 0.5 },
  ]
  const current = nodes[selected]
  const volume = (key: 'target' | 'source') =>
    links.reduce((a, b) => a + (b[key] === current.id ? b.value : 0), 0)
  const amount = Math.max(volume('target'), volume('source'))
  return (
    <Card style={grid}>
      <div style={row}>
        <Waves size={19} color="#166fa7" />
        <strong style={{ marginRight: 'auto' }}>青麓灌区</strong>
        <Button
          variant="secondary"
          onClick={() => {
            change(50)
            pick(2)
          }}
        >
          <RotateCcw size={14} />
          均分水量
        </Button>
      </div>
      <div
        style={{
          ...row,
          background: 'linear-gradient(120deg,#e2f6f6,#eff7fe)',
          borderRadius: 14,
          padding: '13px 16px',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span style={{ ...quiet, color: '#145872' }}>{current.label} · 每小时水量</span>
          <Statistic
            value={amount}
            suffix="m³"
            duration={360}
            valueStyle={{ fontSize: 26, color: '#14446c' }}
          />
        </div>
        <svg width="150" viewBox="0 0 150 74" aria-hidden style={{ maxWidth: '100%' }}>
          <circle cx="103" cy="17" r="13" fill="#ffd181" />
          <path d="M0 46L49 2L78 30L93 19L150 47Z" fill="#78b4cf" />
          <path d="M27 22L49 2L66 18L52 14L46 19L40 15Z" fill="white" />
          <path d="M0 54L36 28L83 48L118 28L150 42V69H0Z" fill="#4a9e7e" />
          <path d="M0 47Q48 62 150 48V69H0Z" fill="#8fce96" />
          <g stroke="#def7ff" fill="none" style={{ transition: 'stroke-width var(--yuani-duration-base)' }}>
            <path d="M72 47Q70 55 17 69" strokeWidth={north / 48} />
            <path d="M74 47Q78 54 134 69" strokeWidth={south / 48} />
          </g>
        </svg>
      </div>
      <SankeyChart
        aria-label="每小时引水去向"
        unit=" m³"
        height={230}
        nodes={nodes}
        links={links}
        selected={selected}
        onSelect={pick}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>北渠 {split}%</strong>
        <span style={quiet}>南渠 {100 - split}%</span>
      </div>
      <Slider aria-label="北渠分水比例" value={split} min={20} max={80} step={5} onChange={change} />
      <div style={quiet}>
        两处水源共供水 800 m³/h。拖动分水闸或选择节点，查看该处流量，占总供水的 {(amount / 8).toFixed(1)}%。
      </div>
    </Card>
  )
}
