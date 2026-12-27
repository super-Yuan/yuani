import { useState } from 'react'
import { Activity, HeartPulse, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, Card, ScatterChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const runs = [
  [386, 130, 4.8],
  [330, 153, 6],
  [254, 181, 3.2],
  [405, 123, 5.5],
  [351, 147, 7.2],
  [268, 172, 4.6],
  [389, 135, 6.4],
  [325, 160, 8],
  [249, 178, 4.2],
  [378, 132, 6.6],
  [318, 154, 9.5],
  [260, 178, 3.6],
  [402, 128, 4.2],
  [336, 157, 5],
  [275, 171, 3.2],
  [396, 130, 5.6],
  [312, 159, 7.8],
  [244, 183, 4.7],
].map(([x, y, km], i) => ({
  label: '5 月 ' + (2 + i + Math.floor(i / 2)) + ' 日',
  x,
  y,
  km,
  group: ['轻松跑', '节奏跑', '间歇跑'][i % 3],
}))
const pace = (s: number) => Math.floor(s / 60) + '′' + String(s % 60).padStart(2, '0') + '″'
export default function SprintScatter() {
  const [period, change] = useState('全月')
  const [index, pick] = useState(3)
  const data = period === '全月' ? runs : period === '上半月' ? runs.slice(0, 9) : runs.slice(9)
  const run = data[index]
  return (
    <Card style={grid}>
      <div style={row}>
        <Activity size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>五月训练日志</strong>
        <Segmented
          aria-label="训练周期"
          options={['上半月', '下半月', '全月']}
          value={period}
          onChange={(v) => {
            change(v)
            pick(0)
          }}
        />
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          background: 'var(--yuani-canvas)',
          padding: 16,
          borderRadius: 12,
        }}
      >
        <div style={{ display: 'grid', gap: 4 }}>
          <strong>
            {run.label} · {run.group}
          </strong>
          <span style={quiet}>
            {run.km} km　每公里 {pace(run.x)}
          </span>
        </div>
        <div style={row}>
          <HeartPulse size={20} color="#d44c68" />
          <Statistic value={run.y} duration={400} valueStyle={{ fontSize: 23 }} suffix="bpm" />
        </div>
      </div>
      <ScatterChart
        aria-label="每公里配速与平均心率"
        xLabel="配速"
        xUnit="秒/km"
        yLabel="心率"
        unit=" bpm"
        data={data}
        selected={index}
        onSelect={pick}
        radius={7}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          aria-label="上次训练"
          onClick={() => pick((index + data.length - 1) % data.length)}
        >
          <ChevronLeft size={16} />
        </Button>
        <span style={quiet}>
          第 {index + 1} 次 / 共 {data.length} 次
        </span>
        <Button variant="secondary" aria-label="下次训练" onClick={() => pick((index + 1) % data.length)}>
          <ChevronRight size={16} />
        </Button>
      </div>
      <span style={quiet}>横轴越靠左，跑速越快。点击图例筛选训练类型，日志按日期保留完整记录。</span>
    </Card>
  )
}
