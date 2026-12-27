import { useState } from 'react'
import { AudioLines } from 'lucide-react'
import { Card, ViolinChart, Segmented, Slider } from '../../lib/Primitives.tsx'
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

const bands = ['低频', '中频', '高频']
export default function HallViolin() {
  const [band, choose] = useState('中频'),
    [index, pick] = useState(1),
    [curtain, adjust] = useState(35)
  const freq = bands.indexOf(band)
  const data = ['前排', '中排', '后排'].map((label, i) => ({
    label,
    color: ['#2767bd', '#7657c4', '#0a8b85'][i],
    values: Array.from(
      { length: 19 },
      (_, k) =>
        +(
          2.4 -
          freq * 0.21 -
          ((0.2 + 0.13 * freq) * curtain) / 100 -
          (2 - i) * 0.095 +
          0.1 * Math.sin(i + k * 0.97) +
          0.055 * Math.cos(freq + k * 2.1 + i)
        ).toFixed(2),
    ),
  }))
  const seat = data[index]
  const mean = seat.values.reduce((s, v) => s + v, 0) / seat.values.length
  return (
    <Card style={grid}>
      <div style={row}>
        <AudioLines size={18} color="#5e59a6" />
        <strong style={{ marginRight: 'auto' }}>音乐厅调音</strong>
        <Segmented aria-label="测试频段" options={bands} value={band} onChange={choose} />
      </div>
      <div
        style={{
          ...panel,
          background: 'radial-gradient(circle at 15% 120%,#424686,#172142 70%)',
          color: 'white',
        }}
      >
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.hall-seat-22{transition:fill .36s}.hall-ring-22{animation:hall-wave-22 1.75s ease-out 2;transform-origin:68px 4px}@keyframes hall-wave-22{0%{opacity:0;transform:scale(.17)}25%{opacity:.52}100%{opacity:0;transform:scale(1.12)}}}'
          }
        </style>
        <svg aria-hidden width="136" height="76" viewBox="0 0 136 76">
          <rect x="45" y="2" width="46" height="7" rx="3" fill="#ffdc99" />
          <g key={band + index}>
            {[0, 1].map((i) => (
              <path
                className="hall-ring-22"
                key={i}
                d="M4 40Q68 92 132 40"
                stroke="#acc2ff"
                fill="none"
                strokeWidth="2"
                opacity="0"
                style={{ animationDelay: i * 0.44 + 's' }}
              />
            ))}
          </g>
          {Array.from({ length: 6 }, (_, j) =>
            Array.from({ length: 9 + j * 2 }, (_, k) => {
              const t = (k / (8 + 2 * j) - 0.5) * 2.26,
                r = 28 + j * 8
              return (
                <circle
                  className="hall-seat-22"
                  key={k}
                  r="2.65"
                  cx={68 + Math.sin(t) * r}
                  cy={3 + Math.cos(t) * r}
                  fill={Math.floor(j / 2) === index ? '#fcd693' : '#8fa3d0'}
                />
              )
            }),
          )}
        </svg>
        <div style={{ marginRight: 'auto' }} aria-live="polite">
          <strong>
            {band} · {seat.label}
          </strong>
          <div style={{ marginTop: 6, color: '#e5e9ff', fontSize: 13 }}>平均混响 {mean.toFixed(2)} 秒</div>
        </div>
      </div>
      <ViolinChart
        data={data}
        aria-label="各座区混响时间的分布"
        selected={index}
        onSelect={pick}
        showMean
        showPoints
        height={235}
        formatValue={(n) => n.toFixed(2) + ' 秒'}
      />
      <div style={{ ...grid, gap: 9 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>吸声帘展开</strong>
          <b>{curtain}%</b>
        </div>
        <Slider aria-label="吸声帘展开比例" min={0} max={100} step={5} value={curtain} onChange={adjust} />
        <span style={quiet}>点选前、中、后排切换座区，每个座区包含 19 个模拟测量点。</span>
      </div>
    </Card>
  )
}
