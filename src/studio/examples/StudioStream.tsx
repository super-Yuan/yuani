import { useState } from 'react'
import { Clapperboard, Layers } from 'lucide-react'
import { Button, Card, Segmented, Statistic, StreamChart } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 14,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const phases = [
  { name: '脚本', color: '#8560be', values: [7, 8, 9, 11, 8, 6, 3, 4, 4, 3, 5, 4, 2, 1, 2, 3, 2, 1, 0, 1] },
  {
    name: '拍摄',
    color: '#2a78c7',
    values: [0, 1, 2, 3, 6, 7, 13, 15, 19, 14, 12, 9, 13, 11, 7, 5, 4, 3, 0, 0],
  },
  {
    name: '剪辑',
    color: '#209b98',
    values: [0, 0, 0, 1, 2, 4, 3, 2, 6, 8, 10, 12, 14, 11, 9, 14, 15, 13, 12, 8],
  },
  { name: '配乐', color: '#d28040', values: [0, 0, 0, 1, 0, 0, 0, 2, 1, 0, 0, 1, 2, 1, 5, 4, 7, 9, 6, 4] },
]
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
export default function StudioStream() {
  const [period, change] = useState('按日'),
    [day, pick] = useState(8),
    [bottom, set] = useState(false)
  const size = period === '按日' ? 1 : 5
  const labels = Array.from({ length: 20 / size }, (_, i) =>
    size === 1 ? 'D' + (i + 1) : '第' + (i + 1) + '周',
  )
  const series = phases.map((row) => ({
    ...row,
    values: labels.map((_, i) => sum(row.values.slice(i * size, (i + 1) * size))),
  }))
  const slot = Math.floor(day / size)
  const times = series.map((p) => p.values[slot])
  const total = sum(times)
  const lead = series[times.indexOf(Math.max(...times))]
  return (
    <Card style={grid}>
      <div style={row}>
        <Clapperboard size={19} color="#7256bb" />
        <strong style={{ marginRight: 'auto' }}>短片工作室</strong>
        <Segmented aria-label="统计粒度" options={['按日', '按周']} value={period} onChange={change} />
      </div>
      <div style={panel}>
        <div>
          <span style={quiet}>{labels[slot]} · 全组总工时</span>
          <Statistic value={total} duration={460} suffix="小时" valueStyle={{ fontSize: 25 }} />
        </div>
        <div style={{ ...grid, gap: 5 }}>
          <span style={quiet}>投入最多</span>
          <strong style={{ ...row, gap: 6 }}>
            <span style={{ background: lead.color, width: 11, height: 11, borderRadius: 4 }} />
            {lead.name} · {((lead.values[slot] / total) * 100).toFixed(1)}%
          </strong>
        </div>
      </div>
      <StreamChart
        aria-label="团队分阶段工时"
        baseline={bottom ? 'zero' : 'center'}
        smooth={!bottom}
        unit=" 小时"
        labels={labels}
        series={series}
        selected={slot}
        onSelect={(i) => pick(i * size)}
        height={224}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ ...quiet, flex: '1 1 180px' }}>
          每周 5 个工作日。图例仅筛选河流图，上方始终统计全组。
        </span>
        <Button aria-pressed={bottom} variant="secondary" onClick={() => set(!bottom)}>
          <Layers size={15} />
          {bottom ? '居中河流' : '底部堆叠'}
        </Button>
      </div>
    </Card>
  )
}
