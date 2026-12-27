import { useState } from 'react'
import { Telescope, RotateCw } from 'lucide-react'
import { Button, Card, Segmented, SunburstChart } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

const sectors = ['南天', '北天']
const survey = [
  {
    label: '蓝湾',
    color: '#296fcc',
    stars: [
      ['蓝一', '海雾', '薄冰', 48, 21, 13, 28],
      ['蓝二', '黄沙', '新月', 15, 29, 28, 33],
    ],
  },
  {
    label: '余烬',
    color: '#df6852',
    stars: [
      ['焰一', '流火', '晚霞', 24, 13, 42, 17],
      ['焰二', '雪影', '雨幕', 32, 27, 19, 25],
    ],
  },
  {
    label: '星槎',
    color: '#9265d7',
    stars: [
      ['槎一', '翠羽', '萤光', 33, 12, 18, 26],
      ['槎二', '浮山', '落日', 18, 21, 38, 35],
    ],
  },
] as const
function Planet({ south }: { south: boolean }) {
  return (
    <svg viewBox="0 0 140 90" width={138} aria-hidden style={{ maxWidth: '56%' }}>
      <style>{`@media(prefers-reduced-motion:no-preference){.galaxy-orbit{transform-origin:70px 45px;animation:galaxy-turn 18s linear infinite}.galaxy-disc{transition:fill .5s}.galaxy-star{animation:galaxy-pulse 1.6s ease-in-out infinite alternate}@keyframes galaxy-turn{to{transform:rotate(360deg)}}@keyframes galaxy-pulse{to{opacity:.3}}}`}</style>
      {Array.from({ length: 32 }, (_, i) => (
        <circle
          key={i}
          className="galaxy-star"
          style={{ animationDelay: -i * 0.17 + 's' }}
          cx={(i * 47) % 138}
          cy={2 + ((i * 13) % 84)}
          r={i % 5 === 0 ? 1.4 : 0.75}
          fill="#efdaff"
        />
      ))}
      <g transform="rotate(-16 70 45)">
        <ellipse cx="70" cy="45" rx="54" ry="10" stroke="#85aff0" strokeWidth="4" fill="none" />
        <circle className="galaxy-disc" cx="70" cy="45" r="30" fill={south ? '#ed9264' : '#5697dd'} />
        <path
          d="M41 37Q49 10 76 16Q88 19 93 26Q73 21 41 37M40 42Q73 30 98 34L99 40Q62 39 40 49Z"
          fill="#fff5d3"
          opacity=".56"
        />
        <path d="M61 73Q90 71 93 26Q116 67 72 75Z" fill="#342963" opacity=".32" />
        <path d="M16 45a54 10 0 1 0 108 0" stroke="#b1c8f7" strokeWidth="4" fill="none" />
      </g>
      <g className="galaxy-orbit">
        <circle cx="70" cy="45" r="40" stroke="#bcc9ff" opacity=".45" strokeDasharray="3,6" fill="none" />
        <circle cx="110" cy="45" r="4" fill="#ffe78e" />
      </g>
    </svg>
  )
}

export default function GalaxySunburst() {
  const [sector, choose] = useState(sectors[0])
  const [angle, rotate] = useState(0)
  const [picked, select] = useState<number | null>(null)
  const south = sector === sectors[0]
  const data = survey.map(({ label, color, stars }) => ({
    label,
    color,
    children: stars.map(([star, first, second, a, b, c, d]) => ({
      label: star,
      children: [
        { label: first, value: south ? a : c },
        { label: second, value: south ? b : d },
      ],
    })),
  }))
  const names = data.flatMap((group) => [
    group.label,
    ...group.children.flatMap((star) => [star.label, ...star.children.map((p) => p.label)]),
  ])
  return (
    <Card style={stack}>
      <div style={row}>
        <Telescope size={18} color="#635abe" />
        <strong style={{ marginRight: 'auto' }}>星系巡礼</strong>
        <Segmented options={sectors} value={sector} onChange={choose} aria-label="观测天区" />
      </div>
      <div
        style={{
          ...row,
          background: 'radial-gradient(ellipse at top left,#3a4a91,#151d49 80%)',
          color: '#fff',
          padding: '10px 16px',
          borderRadius: 14,
        }}
      >
        <Planet south={south} />
        <div style={{ ...stack, flex: '1 1 126px', gap: 5 }}>
          <strong>
            {sector}巡天 · {picked === null ? '全景' : names[picked]}
          </strong>
          <span style={{ fontSize: 13, color: '#d0dcff' }}>3 个星区 · 6 颗恒星 · 12 颗行星</span>
        </div>
      </div>
      <SunburstChart
        data={data}
        startAngle={angle}
        unit=" 次"
        height={316}
        aria-label="巡天观测记录"
        innerRadius={0.31}
        centerLabel="观测"
        gap={2}
        selected={picked}
        onSelect={select}
        onDrill={select}
      />
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 170px' }}>
          从内向外依次为星区、恒星与行星。逐层点选查看虚构星系的观测次数。
        </span>
        <Button variant="secondary" onClick={() => rotate((angle + 45) % 360)}>
          <RotateCw size={14} />
          旋转 45°
        </Button>
      </div>
    </Card>
  )
}
