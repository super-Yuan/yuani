import { useState } from 'react'
import { LifeBuoy, RotateCcw } from 'lucide-react'
import {
  Button,
  Card,
  FlyLineChart,
  Segmented,
  Slider,
  Statistic,
  harborMap,
  harborPorts,
} from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const hubs = ['白沙', '月湾']
const needs = [
  { id: 'a', weight: 5 },
  { id: 'b', weight: 2 },
  { id: 'e', weight: 6 },
  { id: 'f', weight: 7 },
]
export default function RescueFlights() {
  const [hub, change] = useState(hubs[0])
  const [load, update] = useState(240)
  const [selected, pick] = useState(3)
  const source = harborPorts.find((p) => p.label === hub)!
  const points = harborPorts.filter((p) => p === source || needs.some((n) => n.id === p.id))
  const routes = needs.map(({ id, weight }) => ({
    source: source.id,
    target: id,
    value: (load * weight) / 20,
    color: weight > 5 ? '#b44927' : '#1a6aba',
  }))
  const current = routes[selected]
  const target = points.find((p) => p.id === current.target)!
  return (
    <Card style={grid}>
      <div style={row}>
        <LifeBuoy size={20} color="#c05430" />
        <strong style={{ marginRight: 'auto' }}>海湾应急调度中心</strong>
        <Segmented aria-label="调度中心" options={hubs} value={hub} onChange={change} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>补给总量 {load} kg</strong>
        <Button
          variant="secondary"
          onClick={() => {
            update(240)
            pick(3)
            change(hubs[0])
          }}
        >
          <RotateCcw size={14} />
          重置方案
        </Button>
      </div>
      <Slider aria-label="补给总量" min={100} max={500} step={20} value={load} onChange={update} />
      <FlyLineChart
        geo={harborMap}
        points={points}
        routes={routes}
        curvature={-0.22}
        duration={1650}
        height={238}
        unit=" kg"
        aria-label="模拟海湾补给线路"
        selected={selected}
        onSelect={pick}
      />
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          borderRadius: 14,
          padding: 15,
          background: needs[selected].weight > 5 ? '#fff2e7' : '#eaf5ff',
        }}
      >
        <div style={{ color: current.color }}>
          <strong>
            {hub} → {target.label}
          </strong>
          <div style={{ fontSize: 13, marginTop: 6 }}>
            {needs[selected].weight > 5 ? '优先补给' : '常规补给'} · 分配 {needs[selected].weight * 5}%
          </div>
        </div>
        <Statistic
          value={current.value}
          suffix=" kg"
          duration={320}
          valueStyle={{ fontSize: 24, color: current.color }}
        />
      </div>
      <span style={quiet}>模拟演练 · 橙色航线优先。调节补给总量，按各站需求比例分配物资。</span>
    </Card>
  )
}
