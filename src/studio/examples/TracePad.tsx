import { useState } from 'react'
import { Orbit } from 'lucide-react'
import { Card, SignaturePad, Switch, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const stars = [
  [46, 56],
  [98, 38],
  [150, 54],
  [199, 88],
  [307, 71],
  [323, 139],
  [241, 155],
]
const skyHeight = 196

function Chart({ visible }: { visible: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 370 196"
      preserveAspectRatio="none"
      width="100%"
      height={skyHeight}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'block',
        borderRadius: 14,
        background: '#14223e',
        pointerEvents: 'none',
      }}
    >
      <style>{`
      @media(prefers-reduced-motion:no-preference) {
        .trace-guide{transition:opacity var(--yuani-duration-slow) var(--yuani-ease-out)}
        .trace-guide[opacity="1"] .trace-link{animation:trace-link-in .82s var(--yuani-ease-out)}
        .trace-guide[opacity="1"] .trace-star{animation:trace-star-in .68s var(--yuani-ease-out) backwards}
        @keyframes trace-link-in {from{stroke-dashoffset:1}}
        @keyframes trace-star-in {from{opacity:0;transform:scale(.35)}65%{transform:scale(1.28)}}
      }
    `}</style>
      <g className="trace-guide" opacity={visible ? 1 : 0}>
        <path fill="#203154" d="M0 0H140Q206 110 370 65V196H280Q131 41 0 86Z" />
        <path fill="#19294a" d="M0 0H66Q206 167 370 94V196Q165 122 0 37Z" />
        <g fill="#b4c9fb">
          {Array.from({ length: 110 }, (_, i) => (
            <circle
              key={i}
              r={i % 6 === 0 ? 1.2 : 0.7}
              cx={(i * 137 + 73) % 370}
              cy={(i * i * 11 + i * 5 + 23) % 196}
              opacity={0.2 + (i % 5) * 0.1}
            />
          ))}
        </g>
        <polyline
          points={[...stars, stars[3]].map((p) => p.join(',')).join(' ')}
          className="trace-link"
          fill="none"
          stroke="#91b4e4"
          strokeWidth="1.6"
          pathLength={1}
          strokeDasharray="1"
        />
        {stars.map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <g className="trace-star" style={{ animationDelay: i * 65 + 'ms' }}>
              <circle r={12} fill="#82a9ff" opacity=".15" />
              <circle r={7} fill="#96c6ff" opacity=".35" />
              <path fill="#ebf3ff" d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10" />
              <circle r={3.6} fill="#ffffff" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}
export default function TracePad() {
  const [visible, toggle] = useState(true)
  const [count, setCount] = useState(0)
  return (
    <Card style={stack}>
      <div style={row}>
        <Orbit aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>星座描摹</strong>
        <Badge tone="primary">北斗七星</Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          显示星图
          <Switch checked={visible} onChange={(e) => toggle(e.currentTarget.checked)} />
        </label>
        <span role="status" style={muted}>
          已绘 {count} 笔
        </span>
      </div>
      <div style={{ position: 'relative', isolation: 'isolate' }}>
        <Chart visible={visible} />
        <SignaturePad
          height={skyHeight}
          placeholder=""
          aria-label="星座描摹"
          color="#ffcd61"
          strokeWidth={3}
          onChange={(strokes) => setCount(strokes.length)}
        />
      </div>
      <div style={{ ...row, ...muted, gap: 7 }}>
        <span aria-hidden style={{ background: '#ffcd61', height: 4, width: 14, borderRadius: 2 }} />
        你的笔迹
        <span
          aria-hidden
          style={{ background: '#91b4e4', height: 4, width: 14, borderRadius: 2, marginLeft: 10 }}
        />
        参考线
      </div>
      <span style={muted}>从左侧的斗柄开始连星。可用方向键移动，按住 Shift 加速，空格落笔或抬笔。</span>
    </Card>
  )
}
