import { useState } from 'react'
import { Sailboat } from 'lucide-react'
import { Card, DualAxisChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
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

const hours = Array.from({ length: 12 }, (_, i) => (i + 6).toString().padStart(2, '0') + ':00')
const tides = [0.3, 0.7, 1.4, 2.3, 2.8, 3.2, 2.9, 2.4, 1.6, 1.1, 0.6, 0.2, 0.3]
const winds = [4, 6, 5, 7, 8, 6, 9, 11, 10, 8, 5, 4, 6]

export default function HarborDual() {
  const [bay, select] = useState('月牙湾')
  const [day, change] = useState('今天')
  const [hour, pick] = useState(5)
  const east = bay === '东岬'
  const next = day === '明天'
  const wind = hours.map((_, i) => winds[i + Number(next)] + (east ? (i % 3) + 1 : 0))
  const tide = hours.map((_, i) => Number((tides[i + Number(east)] + (next ? 0.4 : 0)).toFixed(1)))
  const high = tide.indexOf(Math.max(...tide))
  return (
    <Card style={grid}>
      <div style={row}>
        <Sailboat size={19} color="#168174" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>潮汐观测站</strong>
        <Segmented aria-label="观测日期" options={['今天', '明天']} value={day} onChange={change} />
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 260px' }}>
          <svg
            width="120"
            height="76"
            viewBox="0 0 120 76"
            aria-hidden
            style={{ maxWidth: '31%', height: 'auto', borderRadius: 10, background: '#e1eeff' }}
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.harbor-water-21{transition:transform .52s cubic-bezier(.22,.8,.22,1)}.harbor-sail-21{animation:harbor-sail-21 3.6s ease-in-out infinite alternate;transform-origin:60px 43px}@keyframes harbor-sail-21{from{transform:rotate(-3deg)}to{transform:rotate(5deg)}}}'
              }
            </style>
            <circle cx="94" cy="21" r="11" fill="#ffbf77" />
            <path d="M0 26Q15 24 34 41T70 49Q96 36 120 34V76H0Z" fill="#a6c8ed" />
            <g
              className="harbor-water-21"
              style={{ transform: 'translateY(' + (21 - 6 * tide[hour]) + 'px)' }}
            >
              <path d="M0 45Q15 38 30 44T60 44T90 44T120 44V85H0Z" fill="#4388df" />
              <g className="harbor-sail-21">
                <path d="M58 11V38H38Z" fill="#fff" />
                <path d="M61 16V38H76Z" fill="#ff985e" />
                <path d="M33 40H83L75 48H43Z" fill="#194986" />
              </g>
              <path d="M0 48Q15 55 30 49T60 49T90 49T120 49V85H0Z" fill="#20a79c" />
            </g>
          </svg>
          <div style={{ flex: 1 }}>
            <strong>
              {bay} · {hours[hour]}
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>
              高潮 {hours[high]} · {tide[high]} 米
            </div>
          </div>
        </div>
        <div style={{ ...row, justifyContent: 'space-between', flex: '1 1 150px' }}>
          <Statistic
            title="风速"
            duration={420}
            value={wind[hour]}
            suffix="m/s"
            valueStyle={{ fontSize: 23, color: '#3465ce' }}
          />
          <Statistic
            title="潮位"
            duration={420}
            value={tide[hour]}
            suffix="米"
            precision={1}
            valueStyle={{ fontSize: 23, color: '#168174' }}
          />
        </div>
      </div>
      <DualAxisChart
        aria-label={bay + day + '逐时风速与潮位'}
        labels={hours}
        selected={hour}
        onSelect={pick}
        left={{ name: '风速', values: wind, color: '#4275d7' }}
        leftUnit=" m/s"
        right={{ name: '潮位', values: tide, color: '#168174' }}
        rightUnit=" 米"
        rightZero
        formatRight={(v) => v.toFixed(1) + ' 米'}
      />
      <div style={row}>
        <Segmented aria-label="观测海湾" options={['月牙湾', '东岬']} value={bay} onChange={select} />
        <span style={{ ...quiet, flex: '1 1 180px' }}>
          选择时刻查看水位变化。蓝柱读左轴，绿色曲线读右轴。数据为模拟值。
        </span>
      </div>
    </Card>
  )
}
