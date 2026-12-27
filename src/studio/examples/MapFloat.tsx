import { useState } from 'react'
import { MapPinned, LocateFixed, RotateCcw, Footprints } from 'lucide-react'
import { Badge, Card, FloatButton } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

export default function MapFloat() {
  const [located, locate] = useState(false)
  return (
    <Card style={stack}>
      <style>{`
    .city-plan{transform-origin:200px 128px}
    .city-plan[data-close]{transform:scale(1.5) translate(-88px,44px)}
    .city-path{stroke-dasharray:1;stroke-dashoffset:1}
    .city-plan[data-close] .city-path{stroke-dashoffset:0}
    @media(prefers-reduced-motion:no-preference){
     .city-plan{transition:transform .72s cubic-bezier(.21,.72,.21,1)}
     .city-path{transition:stroke-dashoffset .66s var(--yuani-ease-out)}
     .city-plan[data-close] .city-pin{animation:city-hop .6s .25s var(--yuani-ease-out)}
     @keyframes city-hop{35%{translate:0 -7px}65%{translate:0 0}80%{translate:0 -1.8px}}
    }`}</style>
      <div style={row}>
        <MapPinned size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>地图定位</strong>
        <Badge>示意地图</Badge>
      </div>
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 12,
          background: '#e6e9e4',
          minHeight: 224,
        }}
      >
        <svg
          viewBox="0 0 400 256"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
          style={{ display: 'block' }}
          role="img"
          aria-label={located ? '滨河展馆附近街区' : '公园入口与滨河展馆的位置'}
        >
          <g className="city-plan" data-close={located || undefined}>
            <rect x="-40" y="-64" width="540" height="362" fill="#e8e6dd" />
            <path
              fill="#a4dcc0"
              d="M-20 60L136 104L113 178L59 203L66 278H-20ZM240 28L272 -50H460V96L364 76Z"
            />
            <path d="M0 2Q168 -36 147 110T232 265" stroke="#a6d8f1" strokeWidth="34" fill="none" />
            <path
              d="M0 21L430 145M0 106L470 24M-5 210L473 165M74 -20L94 104L33 248M361 0L301 280M193 291L265 -24M168 45L387 280M302 -39L259 65M46 147L144 177M361 119L460 194"
              stroke="#fff"
              strokeWidth="8"
              fill="none"
            />
            <path
              fill="#c8d0db"
              d="M239 103L244 85L323 108L319 125ZM117 203L104 249L63 237L78 207ZM250 151L255 129L305 146L299 172L266 174L271 156Z"
            />
            <path
              d="M112 139L66 124 76 93 214 69 240 77 245 64 291 55 284 88"
              pathLength="1"
              className="city-path"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="4.5"
              stroke="var(--yuani-primary)"
            />
            <circle cx="112" cy="139" r="18" fill="#295dea" opacity=".18" />
            <circle cx="112" cy="139" r="7" fill="var(--yuani-primary)" stroke="#fff" strokeWidth="3" />
            <g className="city-pin">
              <path fill="#d94647" d="M284 89Q268 70 268 62a16 16 0 1 1 32 0Q300 70 284 89Z" />
              <circle cx="284" cy="62" r="6" fill="#fff" />
            </g>
            <g fontSize="13" fontWeight="600" fill="#253554" textAnchor="middle">
              <rect x="80" y="156" width="64" height="24" rx="8" fill="#fff" />
              <text x="112" y="173">
                公园入口
              </text>
              <rect x="251" y="94" width="66" height="24" rx="8" fill="#fff" />
              <text x="284" y="111">
                滨河展馆
              </text>
            </g>
          </g>
        </svg>
        <FloatButton
          position="absolute"
          variant={located ? 'primary' : 'secondary'}
          label={located ? '回到起点' : '定位到展馆'}
          icon={located ? <RotateCcw size={18} /> : <LocateFixed size={20} />}
          onClick={() => locate(!located)}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }} role="status">
        <strong>{located ? '滨河展馆' : '公园入口'}</strong>
        <span style={{ ...muted, ...row }}>
          <Footprints aria-hidden size={15} />
          步行 8 分钟
        </span>
      </div>
      <span style={muted}>切换地图查看步行路线，不读取真实定位。</span>
    </Card>
  )
}
