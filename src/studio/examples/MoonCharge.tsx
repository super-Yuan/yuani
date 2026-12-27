import { useState } from 'react'
import { BatteryCharging, Orbit, RotateCcw } from 'lucide-react'
import { Button, Card, LiquidFillChart, Statistic } from '../../lib/Primitives.tsx'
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

const initial = [32, 76, 49]
export default function MoonCharge() {
  const [charge, set] = useState(initial),
    [index, select] = useState(0)
  const data = ['曙光号', '岚影号', '星尘号'].map((label, i) => ({
    label,
    value: charge[i],
    color: ['#5565c6', '#047f83', '#a04999'][i],
  }))
  const remaining = 100 + initial.reduce((s, v, i) => s + v - charge[i], 0)
  const amount = Math.min(20, remaining, 100 - charge[index])
  return (
    <Card style={grid}>
      <div style={{ ...panel, background: 'linear-gradient(115deg,#112549,#424987)', color: 'white' }}>
        <div style={{ display: 'grid', gap: 9 }}>
          <strong style={row}>
            <Orbit size={17} />
            月面补给站
          </strong>
          <span style={{ fontSize: 13, color: '#d4e4ff' }}>储备电量 · {remaining} kWh</span>
        </div>
        <svg width="144" viewBox="0 0 144 46" style={{ maxWidth: '100%' }} aria-hidden>
          <rect x="1" y="4" width="134" height="38" rx="8" fill="none" stroke="#c1d6fa" />
          <rect x="137" y="15" width="6" height="16" rx="2" fill="#c1d6fa" />
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.moon-cell{transition:width .52s var(--yuani-ease-out)}}'
            }
          </style>
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              className="moon-cell"
              x={7 + i * 12.4}
              y="10"
              width={Math.max(0, Math.min(10, remaining - 10 * i))}
              rx="2"
              height="26"
              fill="#9beae0"
            />
          ))}
        </svg>
      </div>
      <LiquidFillChart
        data={data}
        selected={index}
        onSelect={select}
        height={191}
        shape="rounded"
        unit=" kWh"
        valueMode="value"
        duration={5400}
        aria-label="月球车电量"
      />
      <div style={panel}>
        <div>
          <span style={quiet}>{data[index].label} · 模拟续航</span>
          <Statistic value={charge[index] * 2} suffix="km" duration={470} valueStyle={{ fontSize: 23 }} />
        </div>
        <div style={row}>
          <Button aria-label="恢复初始电量" variant="secondary" onClick={() => set(initial)}>
            <RotateCcw size={15} />
          </Button>
          <Button
            disabled={!amount}
            onClick={() => set(charge.map((v, i) => (index === i ? v + amount : v)))}
          >
            <BatteryCharging size={16} />
            {!remaining ? '已分配完' : amount ? '补给 ' + amount + ' kWh' : '已充满'}
          </Button>
        </div>
      </div>
      <span style={quiet}>选择月球车分配储备电量。每辆车可储存 100 kWh，按每度电 2 km 估算。</span>
    </Card>
  )
}
