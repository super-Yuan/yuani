import { useState } from 'react'
import { Card, Button, Statistic } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 20,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const footer = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
} as const
export default function WaitTrend() {
  const seed = [0, 5, 7, 12, 8, 6]
  const [count, advance] = useState(0)
  const values = [...seed, ...[6, 3, 0, 9, 5, 7].slice(0, count)]
  const [cursor, select] = useState<number>()
  const series = values.map((value, i) => ({ value, label: '09:' + String(i * 5).padStart(2, '0') }))
  const index = cursor ?? series.length - 1
  return (
    <Card style={stack}>
      <strong>门诊服务台 · 模拟叫号</strong>
      <Statistic
        mode="trend"
        series={series}
        lowerIsBetter
        title="平均等候"
        suffix="分钟"
        selectedIndex={index}
        onPointSelect={select}
      />
      <div style={footer}>
        <span>
          {series[index].label} ·{' '}
          {values[index] === 0 ? '无需等候' : values[index] > 8 ? '建议增开窗口' : '正常接诊'}
        </span>
        <Button
          onClick={() => {
            advance((count + 1) % 7)
            select(undefined)
          }}
        >
          {count === 6 ? '重新演示' : '下一次采样'}
        </Button>
      </div>
    </Card>
  )
}
