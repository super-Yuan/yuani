import { useState } from 'react'
import { Leaf, RefreshCw, WifiOff } from 'lucide-react'
import { LineChart, Card, Button, Badge, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const times = Array.from({ length: 13 }, (_, i) => String(i + 7).padStart(2, '0') + ':00')
const samples = [76, 75, 72, 71, 68, 62, 61, 65, 67, 70, 68, 69, 72]
const gaps = [[4, 5], [1, 6, 10], []]
export default function SensorLine() {
  const [preset, pick] = useState(0)
  const [point, inspect] = useState(4)
  const [style, shape] = useState('直线')
  const missing = gaps[preset]
  const values = samples.map((n, i) => (missing.includes(i) ? null : n))
  const value = values[point]
  return (
    <Card style={grid}>
      <div style={row}>
        <Leaf color="#138172" size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>温室 02 · 相对湿度</strong>
        <Badge tone={missing.length ? 'warning' : 'success'}>
          {missing.length ? '缺失 ' + missing.length + ' 条' : '记录完整'}
        </Badge>
      </div>
      <div style={row}>
        <span style={{ ...quiet, marginRight: 'auto' }} role="status">
          {times[point]} · {value === null ? '无信号' : value + '% RH'}
        </span>
        <Segmented aria-label="连线方式" options={['直线', '平滑']} value={style} onChange={shape} />
      </div>
      <LineChart
        aria-label="温室湿度"
        series={[{ name: '湿度', values, color: '#108878' }]}
        labels={times}
        smooth={style === '平滑'}
        legend={false}
        selected={point}
        onSelect={inspect}
        unit="%"
      />
      <span style={quiet}>断线处不做插值。点选缺失的时刻，补回传感器本地记录。</span>
      <div style={row}>
        <Button
          variant="secondary"
          onClick={() => {
            const next = preset === 0 ? 1 : 0
            pick(next)
            inspect(gaps[next][0])
          }}
        >
          <WifiOff size={15} />
          模拟丢包
        </Button>
        <Button disabled={preset === 2} style={{ marginLeft: 'auto' }} onClick={() => pick(2)}>
          <RefreshCw size={15} />
          补齐记录
        </Button>
      </div>
    </Card>
  )
}
