import { useState } from 'react'
import { MapPinned, Route } from 'lucide-react'
import { Card, List, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const trail = [
  { name: '溪石桥', x: 98, y: 103, note: '近水栈道' },
  { name: '松林', x: 165, y: 44, note: '林间小径' },
  { name: '白岩台', x: 259, y: 94, note: '观景平台' },
  { name: '山泉', x: 326, y: 43, note: '补给点' },
]
const start = { x: 24, y: 80 },
  end = { x: 386, y: 78 }
export default function HikeSort() {
  const [route, plan] = useState(trail)
  const stops = [start, ...route, end]
  const path = stops.map((s) => s.x + ',' + s.y).join(' ')
  const length = stops
    .slice(1)
    .reduce((total, p, i) => total + Math.hypot(p.x - stops[i].x, p.y - stops[i].y), 0)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 @keyframes hike-line{from{stroke-dashoffset:1}}
 @keyframes hike-flag{from{scale:.2;opacity:.2}}
 .hike-line{animation:hike-line .6s var(--yuani-ease-out)}
 .hike-flag{transform-box:fill-box;transform-origin:center;animation:hike-flag .28s var(--yuani-ease-out) backwards}
 }`}</style>
      <div style={row}>
        <MapPinned size={19} aria-hidden color="#167362" />
        <strong style={{ marginRight: 'auto' }}>清溪岭穿越</strong>
        <strong aria-live="polite" style={{ color: 'var(--yuani-success-text)' }}>
          约 {(length / 80).toFixed(1)} km
        </strong>
      </div>
      <svg aria-hidden viewBox="0 0 410 145" width="100%" style={{ borderRadius: 12, display: 'block' }}>
        <rect width={410} height={145} fill="#f7efdb" />
        <path d="M0 24Q90 102 140 16T294 48T410 3V145H0Z" fill="#ccdfc9" />
        <path d="M0 102Q50 67 123 94T239 80Q287 59 305 97T410 84V145H0Z" fill="#a1cfae" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M-10 47Q72 97 134 30T236 48Q304 122 425 69"
            transform={'translate(0 ' + (i * 12 - 70) + ')'}
            fill="none"
            stroke="#448265"
            opacity=".2"
          />
        ))}
        <path
          stroke="#83cad6"
          strokeWidth="14"
          fill="none"
          d="M6 150Q38 115 65 138T138 102Q132 82 205 84T250 49Q244 28 303 -4"
        />
        {[
          [25, 26],
          [51, 44],
          [122, 59],
          [144, 34],
          [173, 116],
          [187, 109],
          [299, 85],
          [312, 92],
          [370, 30],
          [380, 22],
          [390, 27],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={'translate(' + x + ' ' + y + ')'}
            fill="#408164"
            d="M0-13L-7-2H-3L-8 6H-1V9H1V6H8L3-2H7Z"
          />
        ))}
        <polyline points={path} fill="none" stroke="white" strokeWidth={8} strokeLinejoin="round" />
        <polyline
          key={path}
          points={path}
          className="hike-line"
          fill="none"
          stroke="#145f53"
          strokeWidth={4}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
        />
        {stops.map((s, i) => (
          <g key={path + i} transform={'translate(' + s.x + ' ' + s.y + ')'}>
            <g className="hike-flag" style={{ animationDelay: i * 70 + 'ms' }}>
              <circle
                r="14"
                fill={i === 0 || i === stops.length - 1 ? '#944826' : '#145f53'}
                stroke="#fff"
                strokeWidth={2.5}
              />
              <text y={5} fill="white" textAnchor="middle" fontSize={14} fontWeight={600}>
                {i === 0 ? '起' : i === stops.length - 1 ? '终' : i}
              </text>
            </g>
          </g>
        ))}
      </svg>
      <List
        mode="sortable"
        aria-label="途经站点"
        items={route}
        rowKey={(s) => s.name}
        onChange={plan}
        renderItem={(s, i) => (
          <div style={{ ...row, gap: 8 }}>
            <b
              style={{
                display: 'grid',
                placeItems: 'center',
                background: '#e6f6ee',
                color: '#146453',
                borderRadius: '50%',
                height: 24,
                width: 24,
              }}
            >
              {i + 1}
            </b>
            <strong style={{ marginRight: 'auto' }}>{s.name}</strong>
            <span style={muted}>{s.note}</span>
          </div>
        )}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 110px' }}>调整途经点，起终点固定。</span>
        <Button variant="secondary" onClick={() => plan(trail)}>
          <Route size={15} aria-hidden />
          推荐路线
        </Button>
      </div>
    </Card>
  )
}
