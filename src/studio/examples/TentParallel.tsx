import { useState } from 'react'
import { Tent } from 'lucide-react'
import { Card, ParallelCoordinates, Segmented, Slider, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const specs = [
  { label: '帐重', unit: 'kg', min: 1, max: 3, invert: true },
  { label: '面积', unit: '㎡', min: 2, max: 4 },
  { label: '防水', unit: 'mm', min: 1000, max: 5000 },
  { label: '价格', unit: '元', min: 400, max: 1600, invert: true },
]
const tents = [
  { label: '轻羽', color: '#2677cc', values: [1.1, 2.2, 2200, 1420] },
  { label: '溪谷', color: '#218875', values: [1.6, 2.9, 4000, 1050] },
  { label: '晴岚', color: '#cf7340', values: [1.9, 3.4, 2700, 650] },
  { label: '山脊', color: '#9863c0', values: [2.4, 3.1, 4600, 850] },
  { label: '星野', color: '#c14c78', values: [2.8, 3.8, 3200, 580] },
]
export default function TentParallel() {
  const [limit, cap] = useState(2.5)
  const [mode, move] = useState('徒步')
  const [choice, pick] = useState(1)
  const candidates = tents.filter((t) => t.values[0] <= limit)
  const selected = Math.min(candidates.length - 1, choice)
  const item = candidates[selected]
  const order = mode === '徒步' ? [0, 2, 1, 3] : [1, 3, 0, 2]
  return (
    <Card style={grid}>
      <div style={row}>
        <Tent size={19} color="#218875" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>双人帐篷选型</strong>
        <Segmented aria-label="维度顺序" options={['徒步', '露营']} value={mode} onChange={move} />
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 250px' }}>
          <svg
            width="116"
            height="74"
            viewBox="0 0 116 74"
            aria-hidden
            style={{ maxWidth: '31%', height: 'auto' }}
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.tent-21{transition:transform .45s cubic-bezier(.22,.8,.22,1),color .32s ease}}'
              }
            </style>
            <circle cx="81" cy="21" r="14" fill="#ffc477" />
            <path d="M0 53L40 12L72 44L100 26L116 47V66H0Z" fill="#afcfd7" />
            <path d="M0 50Q32 45 51 56T116 43V70H0Z" fill="#7dbcb1" />
            <g
              className="tent-21"
              style={{
                transformOrigin: '58px 68px',
                color: item.color,
                transform: 'scaleX(' + (item.values[1] / 4 + 0.13) + ')',
              }}
            >
              <path d="M7 67L35 23L76 18L110 61L66 67Z" fill="currentColor" />
              <path d="M7 67L35 23L66 67Z" fill="#fff" fillOpacity=".35" />
              <path d="M20 67L35 36L52 67Z" fill="#244765" />
              <path d="M7 67L35 23L66 67L110 61" stroke="#fff" fill="none" strokeWidth="1.5" />
            </g>
          </svg>
          <div style={{ flex: 1 }}>
            <strong style={{ color: item.color }}>
              {item.label} · {item.values[0]} kg
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>
              {item.values[1]} ㎡ · 耐水压 {item.values[2]} mm
            </div>
          </div>
        </div>
        <Statistic
          title="参考价"
          value={item.values[3]}
          prefix="¥"
          duration={420}
          valueStyle={{ fontSize: 23, color: item.color }}
        />
      </div>
      <div style={row}>
        <strong>上限 {limit.toFixed(1)} kg</strong>
        <div style={{ flex: '1 1 112px' }}>
          <Slider aria-label="帐重上限" min={1.2} max={3} step={0.1} value={limit} onChange={cap} />
        </div>
        <span style={quiet}>{candidates.length} 款可选</span>
      </div>
      <ParallelCoordinates
        aria-label="帐篷四项指标"
        selected={selected}
        onSelect={pick}
        axes={order.map((i) => specs[i])}
        data={candidates.map((t) => ({ ...t, values: order.map((i) => t.values[i]) }))}
      />
      <span style={quiet}>
        选择一条线查看装备。帐重和价格轴已倒置，越靠上越轻、越便宜。切换用途可将优先比较的两项排到左侧。
      </span>
    </Card>
  )
}
