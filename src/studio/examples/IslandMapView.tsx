import { useState } from 'react'
import { Sun, RotateCcw } from 'lucide-react'
import {
  Button,
  Card,
  MapChart,
  Segmented,
  Slider,
  Statistic,
  harborMap,
  harborPorts,
} from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const installed = [24, 85, 58, 38, 60, 74]
const weather = ['晴朗', '多云', '阴雨']
export default function IslandMapView() {
  const [sky, forecast] = useState(weather[0])
  const [selected, pick] = useState(2)
  const [capacity, update] = useState(installed)
  const data = harborPorts.map(({ id, label }, i) => ({
    id,
    label,
    value: Math.round(capacity[i] * [0.91, 0.56, 0.23][weather.indexOf(sky)]),
  }))
  const current = data[selected]
  return (
    <Card style={grid}>
      <div style={row}>
        <Sun size={20} color="#ba600d" />
        <strong style={{ marginRight: 'auto' }}>岛屿光伏出力</strong>
        <Segmented aria-label="天气模拟" options={weather} value={sky} onChange={forecast} />
      </div>
      <MapChart
        geo={harborMap}
        data={data}
        aria-label="模拟群岛的光伏发电功率"
        showValues
        unit=" kW"
        height={252}
        selected={selected}
        onSelect={pick}
        colors={['#ffe7a3', '#f8ae50', '#e66a42', '#b83d5a']}
      />
      <div
        style={{
          ...grid,
          gap: 10,
          padding: 16,
          borderRadius: 15,
          background: 'linear-gradient(135deg,#fff5de,#fff1e9)',
        }}
      >
        <div style={{ ...row, justifyContent: 'space-between', color: '#83451f' }}>
          <strong>
            {current.label} · 装机 {capacity[selected]} kW
          </strong>
          <Statistic
            value={current.value}
            duration={350}
            suffix=" kW"
            valueStyle={{ color: '#9f4116', fontSize: 23 }}
          />
        </div>
        <Slider
          aria-label="调整所选岛屿的装机容量"
          min={10}
          max={100}
          value={capacity[selected]}
          onChange={(v) => update(capacity.map((n, i) => (i === selected ? v : n)))}
        />
      </div>
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 145px' }}>
          模拟数据 · 当前总出力 {data.reduce((s, p) => s + p.value, 0)} kW。点选岛屿调整装机容量。
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            update(installed)
            forecast(weather[0])
            pick(2)
          }}
        >
          <RotateCcw size={15} />
          还原
        </Button>
      </div>
    </Card>
  )
}
