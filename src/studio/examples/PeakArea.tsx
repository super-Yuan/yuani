import { useState } from 'react'
import { Footprints, MountainSnow, Flag } from 'lucide-react'
import { AreaChart, Card, Slider, Segmented, Statistic, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const routes = [
  {
    name: '冷杉岭',
    step: 0.8,
    color: '#177f77',
    values: [416, 605, 741, 720, 880, 1219, 1402, 1175, 1030, 814, 922, 664, 510],
  },
  {
    name: '石门峰',
    step: 1.2,
    color: '#af6428',
    values: [342, 525, 860, 1210, 1120, 845, 1335, 1573, 1832, 1260, 914, 693, 475],
  },
]
export default function PeakArea() {
  const [route, change] = useState(routes[0].name)
  const [step, move] = useState(4)
  const trail = routes.find((t) => t.name === route)!
  const summit = trail.values.indexOf(Math.max(...trail.values))
  const labels = trail.values.map((_, i) => Number((i * trail.step).toFixed(1)) + ' km')
  const ascent = trail.values
    .slice(1, step + 1)
    .reduce((total, n, i) => total + Math.max(0, n - trail.values[i]), 0)
  return (
    <Card style={grid}>
      <div style={row}>
        <MountainSnow size={20} color={trail.color} />
        <strong style={{ marginRight: 'auto' }}>徒步路书</strong>
        <Segmented
          aria-label="徒步路线"
          options={routes.map((r) => r.name)}
          value={route}
          onChange={change}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Statistic
          title="当前海拔"
          value={trail.values[step]}
          valueStyle={{ fontSize: 24, color: trail.color }}
          suffix="m"
        />
        <Statistic title="累计爬升" value={ascent} valueStyle={{ fontSize: 24 }} suffix="m" />
        <Button variant="secondary" disabled={step === summit} onClick={() => move(summit)}>
          <Flag size={16} />
          {step === summit ? '已登顶' : '定位最高点'}
        </Button>
      </div>
      <AreaChart
        aria-label="路线海拔剖面"
        unit=" m"
        labels={labels}
        series={[{ name: '海拔', values: trail.values, color: trail.color }]}
        selected={step}
        onSelect={move}
        legend={false}
        smooth={false}
        height={208}
      />
      <div style={{ ...grid, gap: 10 }}>
        <div style={{ ...row, color: trail.color }}>
          <Footprints size={19} />
          <strong>{labels[step]}</strong>
          <span style={{ ...quiet, marginLeft: 'auto' }}>全程 {labels[labels.length - 1]}</span>
        </div>
        <Slider aria-label="行进位置" min={0} max={trail.values.length - 1} value={step} onChange={move} />
      </div>
    </Card>
  )
}
