import { useState } from 'react'
import { TramFront, Users } from 'lucide-react'
import { BarChart, Button, Card, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const hours = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']
const days = {
  工作日: [
    [135, 563, 370, 312, 265, 405, 601, 334],
    [62, 342, 257, 244, 158, 223, 376, 228],
  ],
  周末: [
    [60, 138, 326, 419, 468, 486, 371, 224],
    [32, 106, 199, 249, 290, 317, 291, 160],
  ],
}
export default function RailBars() {
  const [day, pick] = useState('工作日')
  const [hour, select] = useState(1)
  const [layout, orient] = useState('竖向')
  const [visible, display] = useState<readonly boolean[]>([true, true])
  const [a, b] = days[day as keyof typeof days]
  const total = a.map((v, i) => (visible[0] ? v : 0) + (visible[1] ? b[i] : 0))
  const peak = total.indexOf(Math.max(...total))
  return (
    <Card style={grid}>
      <div style={row}>
        <TramFront size={19} color="#2060bb" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>南广场换乘站</strong>
        <Segmented options={['工作日', '周末']} value={day} onChange={pick} aria-label="出行日期" />
      </div>
      <div style={{ ...row, background: 'var(--yuani-canvas)', padding: '12px 16px', borderRadius: 12 }}>
        <Users size={16} aria-hidden />
        <span style={quiet}>
          {hours[hour]} · {visible.every(Boolean) ? '合计' : visible[0] ? '城中线' : '滨海线'}
        </span>
        <Statistic value={total[hour]} duration={400} suffix="人" valueStyle={{ fontSize: 21 }} />
        <Button variant="secondary" onClick={() => select(peak)} style={{ marginLeft: 'auto' }}>
          峰值 {hours[peak]}
        </Button>
      </div>
      <BarChart
        aria-label="两条线路进站人数"
        labels={hours}
        series={[
          { name: '城中线', values: a, color: '#3268d8' },
          { name: '滨海线', values: b, color: '#11a397' },
        ]}
        unit=" 人"
        horizontal={layout === '横向'}
        gap={0.28}
        maxBarWidth={24}
        showValues={layout === '横向'}
        onVisibilityChange={display}
        selected={hour}
        onSelect={select}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>进站人数和峰值随图例筛选同步更新。</span>
        <Segmented aria-label="柱图方向" options={['竖向', '横向']} value={layout} onChange={orient} />
      </div>
    </Card>
  )
}
