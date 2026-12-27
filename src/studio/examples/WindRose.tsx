import { useState } from 'react'
import { Wind, Navigation } from 'lucide-react'
import { Card, Statistic, Segmented, Button, RoseChart } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const readings = {
  春季: [16, 28, 21, 10, 8, 4, 6, 7],
  夏季: [4, 8, 14, 27, 25, 11, 8, 3],
  秋季: [12, 7, 4, 5, 12, 23, 27, 10],
  冬季: [25, 15, 7, 4, 6, 3, 11, 29],
}
const compass = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
export default function WindRose() {
  const [season, set] = useState<keyof typeof readings>('春季'),
    [index, select] = useState(1)
  const values = readings[season],
    peak = values.indexOf(Math.max(...values))
  const data = compass.map((label, i) => ({
    label,
    value: values[i],
    color: ['#315db1', '#207db6', '#169ca6', '#289b80', '#61a876', '#49a3bc', '#6774cf', '#6453b8'][i],
  }))
  return (
    <Card style={grid}>
      <div style={row}>
        <Wind size={19} color="#217a9e" />
        <strong style={{ marginRight: 'auto' }}>海岬风向站</strong>
        <Segmented
          aria-label="观测季节"
          options={Object.keys(readings)}
          value={season}
          onChange={(s) => {
            const k = s as keyof typeof readings
            set(k)
            select(readings[k].indexOf(Math.max(...readings[k])))
          }}
        />
      </div>
      <RoseChart
        aria-label="八方风频"
        height={278}
        max={30}
        selected={index}
        onSelect={select}
        legend={false}
        data={data}
        innerRadius={0.32}
        unit="%"
      />
      <div style={panel}>
        <div style={row}>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.yr-pointer{transition:transform .52s var(--yuani-ease-out)}}'
            }
          </style>
          <Navigation
            size={25}
            className="yr-pointer"
            style={{ color: data[index].color, transform: 'rotate(' + (index * 45 - 45) + 'deg)' }}
          />
          <div>
            <div style={quiet}>
              {season} · {compass[index]}风
            </div>
            <Statistic value={values[index]} suffix="%" valueStyle={{ fontSize: 23 }} duration={430} />
          </div>
        </div>
        <Button variant="secondary" disabled={peak === index} onClick={() => select(peak)}>
          {peak === index ? '当前主风向' : '定位主风向'}
        </Button>
      </div>
      <span style={quiet}>点选方位查看风频。四季共用 30% 上限，便于对照。</span>
    </Card>
  )
}
