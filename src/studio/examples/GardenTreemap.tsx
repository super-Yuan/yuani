import { useState } from 'react'
import { Sprout, RotateCcw } from 'lucide-react'
import { Button, Card, TreemapChart, Slider, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

function Rows({ area }: { area: number }) {
  return (
    <svg viewBox="0 0 240 58" width="100%" aria-hidden style={{ maxHeight: 112 }}>
      <rect x="0" y="3" width="240" height="52" rx="9" fill="#eed3a8" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={'translate(' + (11 + i * 19.8) + ' 11)'}>
          <rect x="-8" y="-4" width="16" height="44" fill="#995936" rx="4" />
          {[5, 20, 33].map((n, j) => (
            <g key={j} transform={'translate(0 ' + n + ')'}>
              <path
                d="M0 3Q-8 2 -6 -5Q0 -5 0 3M0 3Q0 -4 7 -4Q8 3 0 3"
                fill={i >= 10 ? '#67cdc4' : '#93d46d'}
              />
              <circle
                className="garden-crop"
                r={i >= area && i < 10 ? 4 : 1.3}
                cy="1"
                fill={i >= area && i < 10 ? '#ff845c' : '#ace683'}
              />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

export default function GardenTreemap() {
  const [beds, plant] = useState(6)
  const [season, choose] = useState('春季')
  const spring = season === '春季'
  const leaf = beds * 4,
    fruit = 40 - leaf
  const data = [
    {
      label: '叶菜',
      color: '#468d47',
      children: [
        { label: spring ? '生菜' : '油麦菜', value: leaf * 0.6 },
        { label: spring ? '菠菜' : '空心菜', value: leaf * 0.4 },
      ],
    },
    {
      label: '果蔬',
      color: '#dd693b',
      children: [
        { label: spring ? '番茄' : '辣椒', value: fruit * 0.5 },
        { label: spring ? '黄瓜' : '茄子', value: fruit * 0.5 },
      ],
    },
    {
      label: '香草',
      color: '#129b8e',
      children: [
        { label: '罗勒', value: 5 },
        { label: '薄荷', value: 3 },
      ],
    },
  ]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.garden-crop{transition:r .34s var(--yuani-ease-out),fill .34s}}`}</style>
      <div style={row}>
        <Sprout size={19} color="#24834e" />
        <strong style={{ marginRight: 'auto' }}>屋顶菜园</strong>
        <Segmented value={season} options={['春季', '夏季']} aria-label="种植季节" onChange={choose} />
      </div>
      <div
        style={{
          ...stack,
          gap: 10,
          borderRadius: 13,
          background: '#f0f7e8',
          padding: '12px 16px',
          color: '#2c5f36',
        }}
      >
        <Rows area={beds} />
        <div style={{ ...row, justifyContent: 'space-between', fontSize: 13 }}>
          <strong>叶菜 {beds} 畦</strong>
          <span>果蔬 {10 - beds} 畦 · 香草 2 畦</span>
        </div>
        <Slider min={2} max={8} step={1} value={beds} onChange={plant} aria-label="叶菜种植畦数" />
      </div>
      <TreemapChart
        data={data}
        formatValue={(n) => +n.toFixed(1) + ' m²'}
        height={236}
        legend={false}
        gap={5}
        aria-label="菜畦分配"
      />
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 160px' }}>
          每畦 4 m²。拖动滑块调节叶菜与果蔬面积，香草区固定。
        </span>
        <Button variant="secondary" onClick={() => plant(6)} disabled={beds === 6}>
          <RotateCcw size={14} />
          重置
        </Button>
      </div>
    </Card>
  )
}
