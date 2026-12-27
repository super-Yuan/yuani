import { useState } from 'react'
import { Sun, RadioTower } from 'lucide-react'
import { Card, Button, HeatmapChart, Slider, Statistic } from '../../lib/Primitives.tsx'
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

const light = [
  [15, 17, 19, 21, 25, 22],
  [23, 24, 28, 27, 33, 29],
  [32, 37, 35, 29, 38, 31],
  [31, 42, 40, 39, 45, 41],
  [42, 35, 36, 49, 46, 44],
]
const cols = ['A', 'B', 'C', 'D', 'E', 'F'],
  rows = ['北侧', '苗床', '中央', '花架', '南侧']
export default function GreenHeat() {
  const [index, select] = useState(22)
  const [shade, adjust] = useState(20)
  const [online, repair] = useState(false)
  const data = light.map((line, r) =>
    line.map((n, c) => (r === 1 && c === 4 && !online ? null : Math.round(n * (1 - shade / 100)))),
  )
  const r = Math.floor(index / 6),
    c = index % 6
  const high = data.flat().filter((n) => n !== null && n > 30).length
  return (
    <Card style={grid}>
      <div style={row}>
        <Sun size={18} color="#aa640c" />
        <strong style={{ marginRight: 'auto' }}>温室光照巡检</strong>
        <Button
          variant="secondary"
          onClick={() => {
            if (online && index === 10) select(9)
            repair(!online)
          }}
        >
          <RadioTower size={14} />
          {online ? '模拟断线' : '重连 E 区'}
        </Button>
      </div>
      <div style={{ ...panel, background: 'linear-gradient(120deg,#fff1d2,#edf7df)' }}>
        <div>
          <span style={{ color: '#575030', fontSize: 13 }}>
            {rows[r]} · {cols[c]} 区
          </span>
          <Statistic value={data[r][c] ?? 0} suffix="klx" valueStyle={{ fontSize: 26, color: '#734418' }} />
        </div>
        <div style={{ color: '#6e552a', fontSize: 13 }}>
          超过 30 klx 的区域
          <div style={{ marginTop: 5 }}>
            <b style={{ fontSize: 19 }}>{high}</b> / {online ? 30 : 29}
          </div>
        </div>
      </div>
      <HeatmapChart
        xLabels={cols}
        yLabels={rows}
        aria-label="温室光照强度"
        values={data}
        unit=" klx"
        height={244}
        min={0}
        max={50}
        showValues
        colors={['#eff7dd', '#fbd775', '#f38c47', '#aa3049']}
        selected={index}
        onSelect={select}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>遮阳网覆盖率</strong>
        <span>{shade}%</span>
      </div>
      <Slider min={0} max={80} step={5} aria-label="遮阳比例" value={shade} onChange={adjust} />
      <span style={quiet}>
        {online ? '全部探头在线。' : '苗床 E 区探头离线，虚线格不参与统计。'}拖动遮阳网滑块，观察光照分布。
      </span>
    </Card>
  )
}
