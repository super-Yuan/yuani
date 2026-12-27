import { useState } from 'react'
import { Waves, RotateCcw } from 'lucide-react'
import { BarChart, Card, Slider, Button, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const labels = ['一', '二', '三', '四', '五', '六', '日'].map((day) => '周' + day)
const flow = [46, 38, 27, 19, 44, 63, 30]
export default function BalanceBars() {
  const [outflow, release] = useState(35)
  const [day, pick] = useState(1)
  const values = flow.map((n) => n - outflow)
  const change = values.reduce((total, n) => total + n, 0)
  const result = 320 + change
  const lowest = values.indexOf(Math.min(...values))
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.reservoir-water{transition:transform .48s var(--yuani-ease-out)}}'
        }
      </style>
      <div style={row}>
        <Waves color="#2177c1" size={20} />
        <strong style={{ marginRight: 'auto' }}>松溪水库 · 蓄水增减</strong>
        <Button variant="secondary" onClick={() => release(35)} disabled={outflow === 35}>
          <RotateCcw size={15} />
          重置
        </Button>
      </div>
      <div style={{ ...row, gap: 16 }}>
        <div
          style={{
            height: 64,
            width: 60,
            border: '2px solid #90c2d1',
            borderRadius: '12px 12px 18px 18px',
            background: '#edf8ff',
            overflow: 'hidden',
          }}
          aria-hidden
        >
          <svg
            className="reservoir-water"
            width="100%"
            viewBox="0 0 60 80"
            style={{ display: 'block', transform: 'translateY(' + (60 - (result / 500) * 60) + 'px)' }}
          >
            <path fill="#72c4db" d="M0 5Q18 -4 38 4T60 4V80H0Z" />
            <path fill="#2687b5" d="M0 10Q12 13 31 6T60 8V80H0Z" />
            <path d="M6 18H20M6 30H15M6 42H20" stroke="#dcf6ff" strokeWidth="2" />
          </svg>
        </div>
        <Statistic
          title="预计周末蓄水"
          value={result}
          suffix="万 m³"
          duration={400}
          valueStyle={{ fontSize: 22 }}
        />
        <span style={{ ...quiet, marginLeft: 'auto' }} role="status">
          {labels[day]} {values[day] > 0 ? '+' : ''}
          {values[day]} 万 m³
        </span>
      </div>
      <BarChart
        aria-label="每日净水量"
        labels={labels}
        height={218}
        selected={day}
        onSelect={pick}
        stacked
        legend={false}
        gap={0.4}
        maxBarWidth={32}
        showValues
        series={[
          { name: '净流入', color: '#178eaa', values: values.map((n) => (n >= 0 ? n : null)) },
          { name: '净流出', color: '#e27d52', values: values.map((n) => (n < 0 ? n : null)) },
        ]}
        unit=" 万 m³"
      />
      <div style={{ ...grid, gap: 9 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>每日放水量</strong>
          <span style={quiet}>{outflow} 万 m³</span>
        </div>
        <Slider aria-label="每日放水量" min={16} max={60} value={outflow} onChange={release} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>
          全周净变化 {change > 0 ? '+' : ''}
          {change} 万 m³
        </span>
        <Button variant="secondary" disabled={day === lowest} onClick={() => pick(lowest)}>
          {values[lowest] < 0 ? '最大亏损' : '最低净流入'} · {labels[lowest]}
        </Button>
      </div>
    </Card>
  )
}
