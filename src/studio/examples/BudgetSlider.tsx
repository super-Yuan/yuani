import { useState } from 'react'
import { Clock3 } from 'lucide-react'
import { Badge, Card, Slider } from '../../lib/Primitives.tsx'

export default function BudgetSlider() {
  const [hours, plan] = useState(12)
  const items = [
    { name: '交互设计', time: hours, color: 'var(--yuani-primary)' },
    { name: '前端开发', time: 32 - hours, color: 'var(--yuani-chart-2)' },
    { name: '联合验收', time: 8, color: 'var(--yuani-chart-3)' },
  ]
  const row = { display: 'flex', alignItems: 'center', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20 }}>
      <style>{`
     .budget-ring circle{fill:none;stroke-width:9}
     @media(prefers-reduced-motion:no-preference){
       .budget-ring circle{transition:stroke-dasharray var(--yuani-duration-base) var(--yuani-ease-out),stroke-dashoffset var(--yuani-duration-base) var(--yuani-ease-out)}
     }
   `}</style>
      <div style={row}>
        <Clock3 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>迭代工时</strong>
        <Badge tone="primary">本周</Badge>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(80px,33%) minmax(0,1fr)',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <svg
          aria-hidden
          className="budget-ring"
          viewBox="0 0 100 100"
          width="100%"
          style={{ maxWidth: 124, justifySelf: 'center' }}
        >
          <g transform="rotate(-90,50,50)">
            {items.map(({ name, time, color }, i) => (
              <circle
                key={name}
                r={42}
                cx={50}
                cy={50}
                stroke={color}
                pathLength={40}
                strokeDasharray={time - 0.34 + ' 40'}
                strokeDashoffset={-(i === 2 ? 32 : i === 1 ? hours : 0)}
              />
            ))}
          </g>
          <text x="50" y="51" textAnchor="middle" fontSize={22} fontWeight={650} fill="var(--yuani-text)">
            40
          </text>
          <text x="50" y="68" textAnchor="middle" fontSize={11} fill="var(--yuani-muted)">
            小时
          </text>
        </svg>
        <div style={{ display: 'grid', gap: 14, fontSize: 13 }}>
          {items.map(({ name, time, color }) => (
            <div key={name} style={row}>
              <span aria-hidden style={{ width: 9, height: 9, borderRadius: 3, background: color }} />
              {name}
              <strong style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' }}>{time} h</strong>
            </div>
          ))}
        </div>
      </div>
      <div style={{ paddingTop: 16, borderTop: '1px solid var(--yuani-border)' }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          设计工时<strong style={{ color: 'var(--yuani-primary)' }}>{hours} 小时</strong>
        </div>
        <Slider
          aria-label="设计工时"
          min={4}
          max={28}
          step={2}
          value={hours}
          onChange={plan}
          aria-valuetext={hours + ' 小时'}
        />
        <div style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>每次调整 2 小时，验收固定 8 小时。</div>
      </div>
    </Card>
  )
}
