import { useState } from 'react'
import { Mountain, Trees, Waves, Waypoints, Check, RotateCcw } from 'lucide-react'
import { Card, Badge, Button, Radio } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const trails = [
  {
    value: '林间漫步',
    icon: <Trees size={18} />,
    description: '2.6 km · 约 45 分钟',
    rise: 75,
    color: '#12715a',
    path: 'M30 120 Q44 60 106 94 T194 110 Q261 67 314 93 T388 98',
    y: 98,
  },
  {
    value: '溪谷穿行',
    icon: <Waves size={18} />,
    description: '5.4 km · 约 2 小时',
    rise: 210,
    color: '#1662b2',
    path: 'M30 120 C54 72 100 119 139 89 S209 43 234 65 S301 105 333 66 T388 62',
    y: 62,
  },
  {
    value: '山脊挑战',
    icon: <Mountain size={18} />,
    description: '8.2 km · 约 4 小时',
    rise: 680,
    color: '#a8442b',
    path: 'M30 120 L96 56 L121 69 L177 27 L238 79 L280 44 L304 52 L342 23 L388 34',
    y: 34,
  },
]
export default function TrailRadio() {
  const [trail, pick] = useState(trails[0])
  const [locked, lock] = useState(false)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
    @keyframes trail-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
    @keyframes trail-arrive{from{scale:.3;opacity:0}}
    .trail-radio-route{animation:trail-draw .62s var(--yuani-ease-out)}
    .trail-end{transform-origin:center;transform-box:fill-box;animation:trail-arrive .3s .25s var(--yuani-ease-out) backwards}
    }`}</style>
      <div style={row}>
        <Waypoints size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>松林公园 · 徒步</strong>
        <Badge tone={locked ? 'success' : 'neutral'}>{locked ? '路线已选定' : '路线难度'}</Badge>
      </div>
      <svg viewBox="0 0 420 150" width="100%" aria-hidden style={{ borderRadius: 12, display: 'block' }}>
        <rect width="420" height="150" fill="#f7f1de" />
        <path fill="#dbecd5" d="M0 55L91 10L141 39L174 0L252 30L310 0L397 8L420 0V150H0Z" />
        <path fill="#bcdcc3" d="M0 104L71 48L104 69L180 15L225 70L271 25L302 34L355 10L420 24V150H0Z" />
        <path fill="#9bcdb1" d="M0 126L44 105L99 121L184 94L222 125L283 81L313 96L363 80L420 99V150H0Z" />
        <g fill="none" stroke="#5f9679" strokeWidth=".9" opacity=".35">
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              transform={'translate(0 ' + (i * 10 - 27) + ')'}
              d="M-10 90C45 45 94 95 134 40T224 16T301 18T444 30"
            />
          ))}
        </g>
        <path
          d="M240 -5C182 24 306 43 226 84S129 111 155 156"
          fill="none"
          stroke="#e1ffff"
          strokeWidth="13"
        />
        <path d="M240 -5C182 24 306 43 226 84S129 111 155 156" fill="none" stroke="#76b9d3" strokeWidth="9" />
        {[34, 52, 66, 113, 132, 258, 272, 307, 350, 371].map((x, i) => (
          <path
            key={x}
            transform={'translate(' + x + ' ' + [61, 65, 51, 121, 114, 27, 14, 121, 108, 133][i] + ')'}
            fill="#41836c"
            d="M0 -12 L-6 -2 H-3 L-8 6 H-1 V10 H1 V6 H8 L3 -2 H6 Z"
          />
        ))}
        {trails.map((item) => (
          <path
            key={item.value}
            d={item.path}
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeDasharray="4 4"
          />
        ))}
        <g key={trail.value} strokeLinecap="round" fill="none">
          <path d={trail.path} stroke="white" strokeWidth="7" />
          <path
            className="trail-radio-route"
            pathLength="1"
            d={trail.path}
            stroke={trail.color}
            strokeWidth="4"
            strokeDasharray="1"
          />
          <circle fill="white" cx={30} cy={120} r={6} stroke={trail.color} strokeWidth={3} />
          <circle
            className="trail-end"
            fill={trail.color}
            cx={388}
            cy={trail.y}
            r={8}
            stroke="white"
            strokeWidth={3}
          />
        </g>
      </svg>
      <Radio
        mode="group"
        aria-label="路线难度"
        direction="vertical"
        variant="card"
        options={trails}
        value={trail.value}
        onChange={(name) => pick(trails.find((item) => item.value === name)!)}
        disabled={locked}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span role="status" style={{ color: trail.color, fontWeight: 550 }}>
          累计爬升 {trail.rise} m
        </span>
        <Button variant={locked ? 'secondary' : 'primary'} onClick={() => lock(!locked)}>
          {locked ? <RotateCcw size={15} aria-hidden /> : <Check size={15} aria-hidden />}
          {locked ? '重新选择' : '选定路线'}
        </Button>
      </div>
    </Card>
  )
}
