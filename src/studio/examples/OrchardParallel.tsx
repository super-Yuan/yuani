import { useState } from 'react'
import { Apple } from 'lucide-react'
import { Card, ParallelCoordinates, Statistic, Segmented, Button } from '../../lib/Primitives.tsx'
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

const apples = [
  { label: 'A01', group: '东坡', color: '#217c68', values: [12.2, 87, 69, 155] },
  { label: 'A02', group: '东坡', color: '#217c68', values: [14.5, 85, 78, 180] },
  { label: 'A03', group: '东坡', color: '#217c68', values: [16.1, 81, 95, 172] },
  { label: 'B01', group: '南坡', color: '#c86935', values: [13.6, 84, 75, 205] },
  { label: 'B02', group: '南坡', color: '#c86935', values: [15.5, 82, 92, 182] },
  { label: 'B03', group: '南坡', color: '#c86935', values: [16.8, 78, 96, 190] },
]
const axes = [
  { label: '糖度', unit: '°Bx', min: 11, max: 17 },
  { label: '含水率', unit: '%', min: 76, max: 88 },
  { label: '成熟度', unit: '%', min: 60, max: 100 },
  { label: '果重', unit: 'g', min: 140, max: 220 },
]
export default function OrchardParallel() {
  const [range, filter] = useState('全部')
  const [fruit, pick] = useState('B02')
  const data = apples.filter(
    (a) => range === '全部' || (range === '＜15' ? a.values[0] < 15 : a.values[0] >= 15),
  )
  const selected = Math.max(
    0,
    data.findIndex((a) => a.label === fruit),
  )
  const item = data[selected]
  const [sweet, water, maturity, mass] = item.values
  return (
    <Card style={grid}>
      <div style={row}>
        <Apple size={19} color="#c86935" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>苹果采样记录</strong>
        <Segmented aria-label="糖度区间" value={range} options={['全部', '＜15', '≥15']} onChange={filter} />
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 250px' }}>
          <svg
            width="92"
            height="82"
            viewBox="0 0 92 82"
            aria-hidden
            style={{ maxWidth: '31%', height: 'auto' }}
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.apple-21{transition:fill .45s ease,transform .5s cubic-bezier(.22,.8,.22,1)}}'
              }
            </style>
            <ellipse cx="46" cy="76" rx="28" ry="4" fill="#cdbca2" fillOpacity=".32" />
            <g
              className="apple-21"
              style={{ transformOrigin: '46px 47px', transform: 'scale(' + (0.66 + mass / 600) + ')' }}
            >
              <path
                d="M47 28Q46 16 39 9"
                stroke="#724139"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
              <path d="M46 18Q47 1 70 7Q62 23 46 18Z" fill="#279a75" />
              <path
                className="apple-21"
                d="M46 25C14 8 4 46 25 70Q32 78 46 73Q60 78 67 70C88 46 78 8 46 25Z"
                fill={'hsl(' + (100 - maturity) * 2 + ',76%,59%)'}
              />
              <path
                d="M26 44Q26 34 35 32"
                stroke="white"
                strokeOpacity=".55"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          </svg>
          <div style={{ flex: 1 }}>
            <strong>
              {item.group} · {item.label} · {mass} g
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>
              <span style={{ whiteSpace: 'nowrap' }}>含水率 {water}%</span>{' '}
              <span style={{ whiteSpace: 'nowrap' }}>成熟度 {maturity}%</span>
            </div>
          </div>
        </div>
        <Statistic
          title="样本糖度"
          value={sweet}
          precision={1}
          suffix="°Bx"
          duration={400}
          valueStyle={{ fontSize: 23, color: item.color }}
        />
      </div>
      <ParallelCoordinates
        aria-label="地块样本四项指标"
        data={data}
        axes={axes}
        selected={selected}
        onSelect={(i) => pick(data[i].label)}
        showPoints={false}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>
          糖度 {range} · {data.length} 枚样本
        </span>
        <Button variant="secondary" onClick={() => pick(data[(selected + 1) % data.length].label)}>
          下一枚
        </Button>
      </div>
      <span style={quiet}>按糖度筛选，点图例单独查看某个地块。四轴量程固定，可跨区间比较同一指标。</span>
    </Card>
  )
}
