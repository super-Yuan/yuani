import { useState } from 'react'
import { BookOpen, RotateCcw } from 'lucide-react'
import { Card, Button, Slider, Statistic, HeatmapChart, Segmented } from '../../lib/Primitives.tsx'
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

const days = ['一', '二', '三', '四', '五', '六', '日']
const periods = ['晨读', '午间', '课后', '晚自习']
const history = [
  [
    [20, 30, 40, 20, 15, 0, 0],
    [5, 25, 10, 0, 10, 45, 30],
    [45, 30, 40, 35, 30, 20, 40],
    [35, 50, 40, 45, 50, 10, 40],
  ],
  [
    [35, 25, 45, 30, 45, 0, 25],
    [10, 15, 15, 5, 20, 45, 50],
    [40, 35, 45, 40, 15, 55, 25],
    [55, 50, 60, 45, 25, 20, 50],
  ],
]
export default function FocusHeat() {
  const [week, switchWeek] = useState('本周')
  const [index, pick] = useState(23)
  const [sessions, set] = useState(history)
  const k = week === '本周' ? 1 : 0,
    values = sessions[k],
    r = Math.floor(index / 7),
    c = index % 7
  const minutes = values[r][c],
    total = values.flat().reduce((a, b) => a + b, 0)
  function edit(n: number) {
    set(
      sessions.map((m, i) =>
        i !== k ? m : m.map((line, y) => (y !== r ? line : line.map((old, x) => (x === c ? n : old)))),
      ),
    )
  }
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.focus-summary-bar{transition:height var(--yuani-duration-base) var(--yuani-ease-out)}}'
        }
      </style>
      <div style={row}>
        <BookOpen size={18} color="#6842b4" />
        <strong style={{ marginRight: 'auto' }}>自习日记</strong>
        <Segmented aria-label="记录周期" value={week} onChange={switchWeek} options={['上周', '本周']} />
      </div>
      <div style={{ ...panel, background: 'linear-gradient(115deg,#f2edff,#f6f8ff)' }}>
        <div>
          <span style={quiet}>{week}累计</span>
          <Statistic value={total} suffix="分钟" valueStyle={{ fontSize: 24, color: '#49339c' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'end', height: 48, gap: 5 }} aria-hidden>
          {days.map((day, x) => (
            <i
              key={day}
              className="focus-summary-bar"
              style={{
                display: 'block',
                width: 9,
                borderRadius: 4,
                height: values.reduce((s, line) => s + line[x], 0) / 2.4 + '%',
                background: x === c ? '#6650cc' : '#b9adf0',
              }}
            />
          ))}
        </div>
      </div>
      <HeatmapChart
        aria-label="每日专注时长"
        xLabels={days}
        yLabels={periods}
        values={values}
        height={210}
        min={0}
        max={60}
        colors={['#f2eeff', '#bda8f5', '#7148d3', '#33246d']}
        unit=" 分钟"
        selected={index}
        onSelect={pick}
        radius={7}
      />
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>
          周{days[c]} · {periods[r]}　{minutes} 分钟
        </strong>
        <Button
          variant="secondary"
          onClick={() => edit(history[k][r][c])}
          disabled={minutes === history[k][r][c]}
        >
          <RotateCcw size={14} />
          还原
        </Button>
      </div>
      <Slider min={0} max={60} step={5} value={minutes} onChange={edit} aria-label="专注时长" />
      <span style={quiet}>点选一格，拖动滑块记录本次时长。两周使用相同色阶，可直接比较。</span>
    </Card>
  )
}
