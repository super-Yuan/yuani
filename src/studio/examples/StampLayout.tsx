import { useState } from 'react'
import { Stamp, MountainSnow, Sailboat, Castle, Waves, Landmark } from 'lucide-react'
import { Card, DragLayout } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const places = [
  { city: '大理', code: 'DALI', icon: MountainSnow, ink: '#164f56', paper: '#b6e0d2', sun: '#fff3ba' },
  { city: '厦门', code: 'XIAMEN', icon: Sailboat, ink: '#153965', paper: '#add5ed', sun: '#ffe4af' },
  { city: '西安', code: 'XI AN', icon: Castle, ink: '#6b2c1d', paper: '#fac297', sun: '#fdf0bd' },
  { city: '三亚', code: 'SANYA', icon: Waves, ink: '#5a2952', paper: '#e9bad8', sun: '#faebcd' },
  { city: '南京', code: 'NANJING', icon: Landmark, ink: '#293965', paper: '#c6c2ed', sun: '#f4edc9' },
]
export default function StampLayout() {
  const [tiles, arrange] = useState(places)
  const [hero, select] = useState('大理')
  return (
    <Card style={stack}>
      <style>{`
      .trip-stamp {display:grid;place-items:center;width:100%;padding:10px;border:0;color:inherit;
        position:relative;container-type:inline-size;cursor:pointer;
        mask:linear-gradient(#000 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat,
          radial-gradient(circle at left,transparent 2px,#000 2.4px) left/4px 8px repeat-y,
          radial-gradient(circle at right,transparent 2px,#000 2.4px) right/4px 8px repeat-y,
          radial-gradient(circle at top,transparent 2px,#000 2.4px) top/8px 4px repeat-x,
          radial-gradient(circle at bottom,transparent 2px,#000 2.4px) bottom/8px 4px repeat-x}
      .trip-stamp > svg {width:100%;height:80px;max-width:118px;border:1px solid currentColor;border-radius:3px}
      .trip-stamp:focus-visible {outline:2px solid var(--yuani-primary); outline-offset:-4px}
      .trip-stamp[aria-pressed=true] > svg {height:100px}
      .trip-stamp :is(span,small){display:none}
      @container(min-width:252px){
        .trip-stamp[aria-pressed=true] span{display:grid;place-items:center;position:absolute;
          right:6%;bottom:14%;width:54px;height:54px;border-radius:50%;
          border:3px double currentColor;font-size:10px;font-weight:700;rotate:-16deg;opacity:.76}
        .trip-stamp[aria-pressed=true] small{display:grid;position:absolute;left:6%;top:20%;width:48px;
          border-block:1px solid currentColor;padding-block:5px;font-size:10px;font-weight:600;letter-spacing:2px;opacity:.8}
      }
      @media(prefers-reduced-motion:no-preference){
        .trip-stamp,.trip-stamp > svg{transition:scale .28s var(--yuani-ease-out), rotate .28s var(--yuani-ease-out)}
        .trip-stamp:hover > svg{rotate:-2deg; scale:1.02}
        .trip-stamp:active{scale:.93}
        .trip-stamp[aria-pressed=true] :is(g,span){animation:stamp-press .42s var(--yuani-ease-out);transform-origin:center}
        @keyframes stamp-press{from{opacity:0;transform:rotate(-15deg) scale(1.34)}}
      }
    `}</style>
      <div style={row}>
        <Stamp size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>南北漫游</strong>
        <span style={muted} role="status">
          主图 · {hero}
        </span>
      </div>
      <DragLayout
        aria-label="旅行邮票册"
        items={tiles}
        onChange={arrange}
        rowKey={(item) => item.city}
        span={(item) => (item.city === hero ? 2 : 1)}
        columns={3}
        gap={10}
        minColumnWidth={96}
        renderItem={({ city, code, icon: Icon, paper, ink, sun }) => (
          <button
            type="button"
            className="trip-stamp"
            style={{ backgroundColor: paper, color: ink }}
            aria-pressed={city === hero}
            aria-label={'设' + city + '为主图'}
            onClick={() => {
              select(city)
              arrange((old) => [
                ...old.filter((item) => item.city === city),
                ...old.filter((item) => item.city !== city),
              ])
            }}
          >
            <svg aria-hidden viewBox="0 0 88 90">
              <rect width="100%" height="100%" fill={paper} />
              <circle cx={52} cy={31} r="22" fill={sun} />
              <g>
                <Icon x={19} y={17} width={50} height={50} strokeWidth={1.3} />
              </g>
              <text
                x={44}
                y={80}
                fill="currentColor"
                textAnchor="middle"
                fontSize="9"
                fontWeight="650"
                letterSpacing="2"
              >
                {code}
              </text>
            </svg>
            {city === hero && (
              <small aria-hidden>
                邮资
                <br />
                1.20
              </small>
            )}
            {city === hero && (
              <span aria-hidden>
                航空邮政
                <br />
                AIR MAIL
              </span>
            )}
          </button>
        )}
      />
      <small style={muted}>拖动城市名调整位置，轻点邮票将它放大并移到首页。</small>
    </Card>
  )
}
