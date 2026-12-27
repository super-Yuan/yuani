import { useState } from 'react'
import { Sailboat, Target } from 'lucide-react'
import { Card, RadarChart, Slider, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = ['耐力', '平衡', '爆发', '转向', '节奏', '协作']
const sessions = [
  [52, 77, 48, 69, 63, 54],
  [64, 75, 59, 68, 71, 60],
  [71, 78, 68, 70, 66, 72],
  [78, 82, 70, 79, 80, 78],
  [82, 86, 78, 85, 79, 88],
  [90, 91, 83, 88, 84, 96],
]
const goals = [85, 90, 80, 85, 85, 90]
export default function PaddleRadar() {
  const [week, visit] = useState(3)
  const [index, select] = useState(2)
  const values = sessions[week - 1],
    gap = goals[index] - values[index]
  const largest = values.map((n, i) => goals[i] - n).reduce((a, v, i, d) => (v > d[a] ? i : a), 0)
  return (
    <Card style={grid}>
      <div style={row}>
        <Sailboat color="#0b797d" aria-hidden size={19} />
        <strong style={{ marginRight: 'auto' }}>划艇训练</strong>
        <Button variant="secondary" onClick={() => select(largest)} disabled={index === largest}>
          <Target size={16} />
          最大差距
        </Button>
      </div>
      <RadarChart
        aria-label="训练周评"
        labels={labels}
        series={[
          { name: '第 ' + week + ' 周', values, color: '#267ed3' },
          { name: '目标', values: goals, color: '#d38924' },
        ]}
        selected={index}
        onSelect={select}
        shape="circle"
        max={100}
        unit=" 分"
        height={274}
      />
      <div style={{ ...grid, gap: 10, borderRadius: 12, padding: 14, background: '#ecf5fc' }}>
        <div role="status" style={row}>
          <strong style={{ marginRight: 'auto' }}>
            {labels[index]} · {values[index]} / {goals[index]} 分
          </strong>
          <span style={muted}>
            {gap > 0 ? '还差 ' + gap + ' 分' : gap === 0 ? '刚好达标' : '超过目标 ' + -gap + ' 分'}
          </span>
        </div>
        <label style={row}>
          <span style={muted}>第 {week} 周</span>
          <Slider
            min={1}
            max={sessions.length}
            aria-label="训练周"
            value={week}
            onChange={visit}
            style={{ flex: '1 1 100px' }}
          />
        </label>
      </div>
      <span style={muted}>拖动滑块回看六周表现，点选维度对照目标分数。</span>
    </Card>
  )
}
