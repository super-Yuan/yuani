import { useRef, useState } from 'react'
import { Orbit } from 'lucide-react'
import { Badge, Card, List, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const catalog = Array.from({ length: 10000 }, (_, i) => i + 1)
const sectors = ['海豚', '白鸟', '蓝鲸', '灯塔', '南风', '飞鱼']
const inks = ['#ffcb78', '#addcf4', '#d2affd', '#f3abb4', '#abe9d9', '#ffe799']
const code = (id: number) => 'SN ' + String(id).padStart(5, '0')
const sector = (id: number) => sectors[(id - 1) % 6] + '区'
const ink = (id: number) => inks[(id - 1) % 6]

function Chart({ id }: { id: number }) {
  const points = Array.from({ length: 7 }, (_, i) => [
    14 + i * 28,
    16 + ((id * 13 * (i + 1) + i * i * 19) % 60),
  ])
  return (
    <svg viewBox="0 0 200 92" style={{ display: 'block', width: '100%' }} aria-hidden>
      {Array.from({ length: 38 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 19) % 200}
          cy={(i * i * 7) % 92}
          fill="#e7eaff"
          opacity=".52"
          r={i % 3 ? 0.8 : 1.2}
        />
      ))}
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={ink(id)}
        strokeWidth="1.4"
        pathLength="1"
        strokeDasharray="1"
      />
      {points.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={i === 3 ? 12 : 6} fill={ink(id)} opacity=".2" />
          <circle cx={x} cy={y} r={i === 3 ? 5 : 2.8} fill={i === 3 ? '#fff' : ink(id)} />
        </g>
      ))}
    </svg>
  )
}
export default function AtlasVirtual() {
  const [active, pick] = useState(1)
  const view = useRef<HTMLDivElement>(null)
  function jump(id: number) {
    view.current?.scrollTo({
      top: (id - 1) * 52,
      behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
    pick(id)
  }
  return (
    <Card style={stack}>
      <style>{`
 .atlas-line[aria-pressed="true"]{background:var(--yuani-primary-soft);color:var(--yuani-primary)}
 .atlas-line:focus-visible{outline-offset:-2px}
 @media(prefers-reduced-motion:no-preference){
 .atlas-chart svg{animation:atlas-rise .45s var(--yuani-ease-out)}
 .atlas-chart polyline{animation:atlas-draw .6s var(--yuani-ease-out)}
 @keyframes atlas-draw{from{stroke-dashoffset:1}}
 @keyframes atlas-rise{from{opacity:.35;transform:translateY(4px)}}
 }`}</style>
      <div style={row}>
        <Orbit size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>星图索引</strong>
        <Badge tone="primary">10,000 条</Badge>
      </div>
      <div
        className="atlas-chart"
        style={{
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: 'auto minmax(0,1fr)',
          gap: 12,
          padding: '8px 16px',
          borderRadius: 12,
          minHeight: 94,
          color: '#f5f6ff',
          background: 'radial-gradient(ellipse at 82% 4%,#485895,transparent 75%),#1b254b',
        }}
      >
        <div style={{ ...stack, gap: 5 }} role="status">
          <span style={{ fontSize: 12, letterSpacing: 1, color: ink(active) }}>{code(active)}</span>
          <strong style={{ fontSize: 19 }}>{sector(active)}</strong>
        </div>
        <Chart key={active} id={active} />
      </div>
      <List
        mode="virtual"
        aria-label="星图索引"
        ref={view}
        items={catalog}
        rowKey={(id) => id}
        itemHeight={52}
        height={208}
        renderItem={(id) => (
          <Button
            variant="secondary"
            className="atlas-line"
            aria-pressed={id === active}
            onClick={() => pick(id)}
            style={{
              display: 'grid',
              gridTemplateColumns: '24px 1fr auto',
              gap: 10,
              textAlign: 'left',
              minHeight: 44,
              padding: '6px 9px',
              border: 'none',
              marginInline: 2,
            }}
          >
            <svg width="24" height="24" aria-hidden>
              <circle cx="12" cy="12" r="12" fill="#243156" />
              <path
                d="M12 3Q13 11 21 12Q13 13 12 21Q11 13 3 12Q11 11 12 3"
                transform={'rotate(' + (id % 4) * 12 + ' 12 12)'}
                fill={ink(id)}
              />
            </svg>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{code(id)}</span>
            <span style={muted}>{sector(id)}</span>
          </Button>
        )}
      />
      <div style={{ ...row, gap: 6 }}>
        {[
          [1, '回到开头'],
          [5000, '第 5000 条'],
          [10000, '最后一条'],
        ].map(([id, label]) => (
          <Button
            key={id}
            variant="secondary"
            style={{ fontSize: 13, paddingInline: 6, flexGrow: 1 }}
            onClick={() => jump(Number(id))}
          >
            {label}
          </Button>
        ))}
      </div>
      <span style={muted}>模拟星图，点选编号查看星位连线。</span>
    </Card>
  )
}
