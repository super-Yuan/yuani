import { useState } from 'react'
import { Coffee } from 'lucide-react'
import { Card, Segmented, Statistic, Switch, ViolinChart } from '../../lib/Primitives.tsx'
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

const grinds = ['细磨', '中磨', '粗磨']
const filters = [
  {
    label: '锥形杯',
    color: '#bd6133',
    values: [121, 125, 127, 129, 129, 130, 135, 142, 144, 145, 147, 148, 148, 149, 151, 152, 156],
  },
  {
    label: '扇形杯',
    color: '#8c579c',
    values: [132, 134, 136, 140, 144, 148, 150, 153, 154, 155, 155, 158, 158, 161, 167, 171, 177],
  },
  {
    label: '平底杯',
    color: '#16847e',
    values: [148, 152, 155, 157, 158, 160, 162, 164, 165, 165, 166, 168, 168, 171, 172, 174, 175],
  },
]
export default function BrewViolin() {
  const [grind, set] = useState('中磨'),
    [index, pick] = useState(0),
    [dots, show] = useState(false)
  const step = 1 - grinds.indexOf(grind)
  const data = filters.map((f, i) => ({
    ...f,
    values: f.values.map((n, k) => n + step * (24 - 4 * i + Math.round(4 * Math.sin(k + i)))),
  }))
  const current = data[index]
  const values = [...current.values].sort((a, b) => a - b)
  const middle = values[(values.length - 1) / 2]
  return (
    <Card style={grid}>
      <div style={row}>
        <Coffee size={19} color="#ad5329" />
        <strong style={{ marginRight: 'auto' }}>手冲实验室</strong>
        <Segmented aria-label="研磨度" options={grinds} value={grind} onChange={set} />
      </div>
      <div
        style={{
          ...panel,
          background: 'linear-gradient(112deg,#442637,#88442f 80%,#a85535)',
          color: 'white',
        }}
      >
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.brew-drop-22{animation:brew-flow-22 .86s cubic-bezier(.54,.05,.82,.34) 4}.brew-pour-22{transition:transform .55s var(--yuani-ease-out)}@keyframes brew-flow-22{0%{opacity:0;transform:translateY(-5px)}25%{opacity:1}100%{transform:translateY(12px)}}}'
          }
        </style>
        <svg aria-hidden width="116" height="78" viewBox="0 0 116 78">
          <ellipse cx="58" cy="72" rx="48" ry="4" fill="#321b28" opacity=".34" />
          <path
            d="M32 69V9H14V69M11 70H96"
            fill="none"
            stroke="#dfaf86"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M84 12C108 3 102 29 81 24M42 50H88C87 82 44 78 42 50M85 52C105 49 100 65 84 63"
            stroke="#fed8ae"
            fill="none"
            strokeWidth="2.5"
          />
          <path
            className="brew-pour-22"
            d="M45 56H85Q81 70 65 70Q49 70 45 56"
            fill="#f9a457"
            style={{ transformOrigin: '65px 70px', transform: 'scaleY(' + (middle - 64) / 145 + ')' }}
          />
          <circle key={grind + index} className="brew-drop-22" cx="65" cy="40" r="2" fill="#ffbc71" />
          <path
            d={['M35 9H95L68 36H62Z', 'M35 9H95L77 33H53Z', 'M37 9H93L84 32H46Z'][index]}
            fill="#ffebc9"
          />
          <path d="M39 15H91M44 20H86M50 25H80" stroke="#c17846" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="65" cy="9" rx="31" ry="5" fill="#d3925e" />
          <ellipse cx="65" cy="9" rx="27" ry="3" fill="#543125" />
        </svg>
        <div style={{ marginRight: 'auto' }} aria-live="polite">
          <strong>
            {current.label} · {grind}
          </strong>
          <div style={{ fontSize: 13, color: '#ffe3c4', marginTop: 5 }}>萃取时长中位数</div>
        </div>
        <Statistic
          value={middle}
          duration={420}
          suffix="秒"
          valueStyle={{ fontSize: 25, color: '#fff2d3' }}
        />
      </div>
      <ViolinChart
        data={data}
        unit=" 秒"
        height={245}
        showPoints={dots}
        aria-label="三种滤杯的萃取时长分布"
        selected={index}
        onSelect={pick}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>每种滤杯各 {values.length} 次，白点为中位数。</span>
        <label style={row}>
          <Switch checked={dots} onChange={(e) => show(e.currentTarget.checked)} />
          样本点
        </label>
      </div>
    </Card>
  )
}
