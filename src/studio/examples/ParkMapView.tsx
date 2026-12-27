import { useState } from 'react'
import { Binoculars, ArrowRight } from 'lucide-react'
import { Button, Card, MapChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

// 模拟保护区，中部水域为多边形内环。
const reserve = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: '青芦湿地' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [108, 31.3],
            [108.1, 31.1],
            [108.45, 31.12],
            [108.7, 31],
            [109.02, 31.1],
            [109.23, 31.05],
            [109.34, 31.2],
            [109.62, 31.28],
            [109.5, 31.52],
            [109.28, 31.54],
            [109.16, 31.82],
            [108.94, 31.76],
            [108.87, 31.89],
            [108.59, 31.83],
            [108.31, 31.86],
            [108.25, 31.64],
            [108.1, 31.6],
            [108, 31.3],
          ],
          [
            [108.42, 31.55],
            [108.64, 31.52],
            [108.73, 31.62],
            [108.92, 31.5],
            [109.15, 31.4],
            [109.05, 31.25],
            [108.98, 31.36],
            [108.84, 31.33],
            [108.69, 31.26],
            [108.55, 31.38],
            [108.31, 31.39],
            [108.42, 31.55],
          ],
        ],
      },
    },
  ],
} as const
const records = [
  { id: 'a', label: '北滩', lon: 108.55, lat: 31.73, value: 72, bird: '白鹭' },
  { id: 'b', label: '东堤', lon: 109.32, lat: 31.39, value: 36, bird: '黑鹳' },
  { id: 'c', label: '苇塘', lon: 109.04, lat: 31.62, value: 84, bird: '白鹭' },
  { id: 'd', label: '南岸', lon: 108.81, lat: 31.15, value: 21, bird: '黑鹳' },
  { id: 'e', label: '西浦', lon: 108.26, lat: 31.29, value: 53, bird: '白鹭' },
]
export default function ParkMapView() {
  const [bird, filter] = useState('全部')
  const [selected, pick] = useState(1)
  const markers = records
    .filter((r) => bird === '全部' || r.bird === bird)
    .map((r) => ({ ...r, color: r.bird === '白鹭' ? '#066e71' : '#a04a3a' }))
  const current = markers[selected]
  return (
    <Card style={grid}>
      <div style={row}>
        <Binoculars size={20} color="#086957" />
        <strong style={{ marginRight: 'auto' }}>青芦湿地巡护</strong>
        <Segmented
          aria-label="鸟类筛选"
          options={['全部', '白鹭', '黑鹳']}
          value={bird}
          onChange={(v) => {
            filter(v)
            pick(0)
          }}
        />
      </div>
      <MapChart
        geo={reserve}
        markers={markers}
        height={246}
        aria-label="模拟湿地观测站"
        unit=" 只"
        selected={selected}
        onSelect={pick}
        legend={false}
      />
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          border: '1px solid var(--yuani-border)',
          padding: 14,
          borderRadius: 14,
        }}
      >
        <div>
          <strong style={{ color: current.color }}>
            {current.label} · {current.bird}
          </strong>
          <Statistic value={current.value} suffix=" 只" duration={320} valueStyle={{ fontSize: 24 }} />
        </div>
        <Button variant="secondary" onClick={() => pick((selected + 1) % markers.length)}>
          下一站 <ArrowRight size={15} />
        </Button>
      </div>
      <span style={quiet}>
        模拟保护区 · {markers.length} 个站点共记录 {markers.reduce((sum, m) => sum + m.value, 0)}{' '}
        只。放大后可拖动地图，点选标记查看记录。
      </span>
    </Card>
  )
}
