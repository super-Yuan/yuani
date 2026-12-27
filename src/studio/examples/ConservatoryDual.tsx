import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { Card, DualAxisChart, Statistic, Segmented, Switch } from '../../lib/Primitives.tsx'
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

const labels = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00']
const zones = [
  {
    name: '兰花馆',
    people: [28, 40, 45, 54, 85, 71, 59, 42, 20],
    stay: [14, 21, 26, 29, 22, 19, 18, 16, 13],
  },
  {
    name: '棕榈馆',
    people: [25, 32, 56, 64, 60, 84, 92, 51, 36],
    stay: [18, 24, 22, 18, 16, 16, 20, 32, 24],
  },
]
export default function ConservatoryDual() {
  const [zone, choose] = useState('兰花馆')
  const [time, pick] = useState(4)
  const [compare, match] = useState(false)
  const active = zone === zones[0].name ? 0 : 1
  const { people, stay } = zones[active]
  const other = zones[1 - active]
  const delta = people[time] - other.people[time]
  return (
    <Card style={grid}>
      <div style={row}>
        <Leaf size={19} color="#168174" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>植物园夜游</strong>
        <Segmented aria-label="主展区" value={zone} options={zones.map((s) => s.name)} onChange={choose} />
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 260px' }}>
          <svg
            width="94"
            height="84"
            viewBox="0 0 94 84"
            aria-hidden
            style={{ maxWidth: '31%', height: 'auto' }}
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.leaf-21{transition:transform .55s cubic-bezier(.22,.8,.22,1)}}'
              }
            </style>
            <path d="M6 80V45A41 41 0 0 1 88 45V80Z" fill="#1c4861" />
            <path
              d="M6 45H88M47 5V80M24 80V45Q24 16 47 5Q70 16 70 45V80"
              stroke="#aad8d8"
              strokeOpacity=".4"
              fill="none"
            />
            <circle cx="60" cy="25" r="9" fill="#ffdd9e" />
            {[-58, -30, 0, 30, 58].map((angle, i) => (
              <path
                key={angle}
                className="leaf-21"
                d="M47 76Q24 49 47 20Q69 51 47 76Z"
                style={{
                  transformOrigin: '47px 75px',
                  transform:
                    'rotate(' + angle + 'deg) scale(' + (0.54 + people[time] / 220 - (i % 2) * 0.16) + ')',
                }}
                fill={i % 2 === 0 ? '#36b29b' : active ? '#b6d280' : '#e8adc9'}
              />
            ))}
            <path d="M6 78H88" stroke="#0c786d" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div style={{ flex: 1 }}>
            <strong>
              {zone} · {labels[time]}
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>
              比{other.name}
              {delta === 0 ? '人数相同' : (delta > 0 ? '多' : '少') + Math.abs(delta) + ' 人'}
            </div>
          </div>
        </div>
        <div style={{ ...row, justifyContent: 'space-between', flex: '1 1 150px' }}>
          <Statistic
            title="入园人数"
            duration={400}
            value={people[time]}
            suffix="人"
            valueStyle={{ fontSize: 23, color: '#188170' }}
          />
          <Statistic
            title={compare ? other.name : '平均停留'}
            duration={400}
            value={compare ? other.people[time] : stay[time]}
            suffix={compare ? '人' : '分'}
            valueStyle={{ fontSize: 23, color: '#9260bc' }}
          />
        </div>
      </div>
      <DualAxisChart
        aria-label={compare ? '各展区入园人数' : '入园人数和平均停留时间'}
        selected={time}
        onSelect={pick}
        labels={labels}
        left={{ name: compare ? zone : '入园', values: people, color: '#189584' }}
        leftUnit=" 人"
        right={{
          name: compare ? other.name : '停留',
          values: compare ? other.people : stay,
          color: '#9a66be',
        }}
        rightUnit={compare ? ' 人' : ' 分'}
        rightType={compare ? 'bar' : 'line'}
      />
      <label style={row}>
        <Switch checked={compare} onChange={(e) => match(e.currentTarget.checked)} />
        对比两馆人数
      </label>
      <span style={quiet}>
        {compare
          ? '并排双柱分别读左右轴。选择时段查看两馆实际人数差。'
          : '每半小时统计一批游客。选择时段，比较该批次的入园人数与平均停留时长。'}
      </span>
    </Card>
  )
}
