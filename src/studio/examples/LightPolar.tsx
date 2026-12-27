import { useState, useId } from 'react'
import { LampCeiling } from 'lucide-react'
import { Card, PolarChart, Segmented, Slider, Statistic } from '../../lib/Primitives.tsx'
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

const shades = ['聚光', '柔光', '双向']
const angle = Array.from({ length: 24 }, (_, i) => i * 15)
export default function LightPolar() {
  const [shade, set] = useState('聚光'),
    [spread, widen] = useState(70),
    [direction, pick] = useState(0)
  const id = useId(),
    two = shade === '双向',
    soft = shade === '柔光'
  const width = soft ? Math.min(165, spread + 40) : spread
  const top = soft ? 235 : two ? 270 : 380
  const power = angle.map((a) => {
    const main = Math.exp(-Math.log(2) * ((2 * Math.min(a, 360 - a)) / width) ** 2)
    const back = two ? 0.65 * Math.exp(-Math.log(2) * ((2 * Math.abs(a - 180)) / width) ** 2) : 0
    return Math.round(top * (main + back))
  })
  const span = Math.min(60, Math.tan((Math.PI * width) / 360) * 35)
  return (
    <Card style={grid}>
      <div style={row}>
        <LampCeiling color="#b46929" size={19} />
        <strong style={{ marginRight: 'auto' }}>配光工作室</strong>
        <Segmented aria-label="灯罩" options={shades} value={shade} onChange={set} />
      </div>
      <div style={{ ...panel, background: '#172944', color: 'white' }}>
        <svg viewBox="0 0 132 98" aria-hidden width={123} style={{ maxWidth: '49%' }}>
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="#fff0b0" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffd496" stopOpacity=".12" />
            </linearGradient>
          </defs>
          <path d="M66 0V34" stroke="#b6bbd5" strokeWidth="2" />
          {two && <path d="M54 36 22 0H110L78 36Z" fill={'url(#' + id + ')'} opacity=".6" />}
          <path d={'M54 42L' + (66 - span) + ' 85H' + (66 + span) + 'L78 42Z'} fill={'url(#' + id + ')'} />
          <ellipse cx="66" cy="85" rx={span} ry="5" fill="#ffdf98" opacity=".5" />
          <path d={soft ? 'M46 42a20 20 0 0 1 40 0Z' : 'M56 29H76L84 42H48Z'} fill="#dda058" />
          <rect x="48" y="41" width="36" height="4" rx="2" fill="#fff8cd" />
          <g
            className="light-beam22"
            style={{ transform: 'rotate(' + angle[direction] + 'deg)', transformOrigin: '66px 43px' }}
          >
            <path d="M66 45V80" stroke="white" strokeDasharray="3 3" />
            <circle cx="66" cy="80" r="3" fill="white" />
          </g>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.light-beam22{transition:transform .47s var(--yuani-ease-out)}}'
            }
          </style>
        </svg>
        <div>
          <span style={{ color: '#c4d8f4', fontSize: 13 }}>{angle[direction]}° 光强</span>
          <Statistic
            value={power[direction]}
            suffix="cd"
            duration={320}
            valueStyle={{ fontSize: 22, color: '#fff5cb' }}
          />
        </div>
        <div style={{ ...row, justifyContent: 'space-between', flex: '1 1 148px', maxWidth: 210 }}>
          <div style={{ color: '#c4d8f4', fontSize: 13 }}>
            有效角度<div style={{ fontSize: 18, fontWeight: 620, color: 'white' }}>{width}°</div>
          </div>
          <div style={{ color: '#c4d8f4', fontSize: 13 }}>
            峰值占比
            <div style={{ fontSize: 18, fontWeight: 620, color: 'white' }}>
              {Math.round((100 * power[direction]) / Math.max(...power))}%
            </div>
          </div>
        </div>
      </div>
      <PolarChart
        labels={angle.map((a) => a + '°')}
        startAngle={180}
        series={[{ name: '光强', values: power, color: '#c56b27' }]}
        unit=" cd"
        selected={direction}
        onSelect={pick}
        max={400}
        innerRadius={0.07}
        showPoints={false}
        legend={false}
        height={300}
        aria-label="灯罩模拟配光曲线"
      />
      <div style={{ ...grid, gap: 8 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>光束角 · {spread}°</strong>
          <span style={quiet}>0° 朝下 · 顺时针</span>
        </div>
        <Slider min={30} max={120} step={5} value={spread} aria-label="光束角" onChange={widen} />
      </div>
      <span style={quiet}>点选方向，查看模拟光强。柔光罩使光束角额外增加 40°。</span>
    </Card>
  )
}
