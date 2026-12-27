import { useId, useState } from 'react'
import { Heart, MapPin } from 'lucide-react'
import { Badge, Button, Card, Carousel } from '../../lib/Primitives.tsx'

const places = [
  {
    name: '暮光海湾',
    route: '灯塔步道 · 2.6 km',
    sky: '#79c7fa',
    glow: '#ffe9bd',
    water: '#27a4bd',
    deep: '#075888',
  },
  {
    name: '雪岭晨光',
    route: '松林小径 · 4.2 km',
    sky: '#f99f8b',
    glow: '#ffedbf',
    water: '#7fa9ce',
    deep: '#335579',
  },
  {
    name: '星夜山谷',
    route: '月光栈道 · 1.8 km',
    sky: '#293a8a',
    glow: '#d4a0f8',
    water: '#7161c4',
    deep: '#34285e',
  },
]

function Postcard({ i }: { i: number }) {
  const id = useId()
  const { sky, glow, water, deep } = places[i]
  return (
    <svg aria-hidden viewBox="0 0 420 186" style={{ display: 'block', width: '100%' }}>
      <defs>
        <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={glow} />
        </linearGradient>
        <linearGradient id={id + 'lake'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={water} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
      </defs>
      <rect width="420" height="124" fill={'url(#' + id + 'sky)'} />
      <circle cx={i === 1 ? 99 : 290} cy="57" r="34" fill="#fff5ce" opacity=".24" />
      <circle cx={i === 1 ? 99 : 290} cy="57" r="24" fill="#fff9db" />
      {i === 2 ? (
        <g fill="white">
          {Array.from({ length: 35 }, (_, j) => (
            <circle key={j} cx={(j * 137) % 410} cy={8 + ((j * 47) % 82)} r={j % 3 === 0 ? 1.3 : 0.7} />
          ))}
          <path d="m50 44 3-2 46-20-44 24Z" />
          <path d="m222 17 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" />
        </g>
      ) : (
        <g stroke="white" strokeWidth="3" opacity=".6" strokeLinecap="round">
          <path d="M21 58h45m-29-7h43m214 12h64m-12 7h36" />
        </g>
      )}
      {i === 0 ? (
        <g>
          <path
            d="M0 75 54 90 82 83 132 104 188 110 230 102 254 109 312 98 342 103 393 83 420 82V125H0Z"
            fill="#76b5c8"
          />
          <path d="M275 119 310 108 330 112 394 90 420 93V125H265Z" fill="#3684a1" />
          <path
            d="M153 44q6 0 10 5 5-8 12-7m4-10q4 0 7 4 4-6 9-5m15 23q3 0 6 3 3-4 7-4"
            stroke={deep}
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : i === 1 ? (
        <g>
          <path
            d="M0 100 58 76 90 92 130 63 163 83 214 38 237 61 280 16 354 92 399 53 420 73V122H0Z"
            fill="#879ac8"
          />
          <path
            d="M280 16 322 59 304 54 299 62 284 49 270 60 265 51 245 58ZM180 68 214 38 243 67 222 58 213 64 204 54Z"
            fill="#fff9f1"
          />
          <path d="M0 82 66 96 112 91 180 109 250 90 308 102 381 72 420 84V124H0Z" fill="#597c9d" />
        </g>
      ) : (
        <g>
          <path d="M0 68Q54 67 134 106L200 93Q260 82 322 111Q387 74 420 84V125H0Z" fill="#937ad3" />
          {Array.from({ length: 19 }, (_, j) => (
            <g key={j} transform={'translate(' + (121 + j * 16) + ' ' + (100 - 13 * (j % 3)) + ')'}>
              <rect width="15" height="52" fill="#534492" />
              <path d="M4 5v3m6 0v3m-6 3v4m6 6v3" stroke="#ffe3a0" opacity=".84" strokeWidth="2" />
            </g>
          ))}
          <path d="M0 99Q90 64 192 113Q309 131 420 89V126H0Z" fill="#46367f" />
        </g>
      )}
      <rect y="118" width="420" height="68" fill={'url(#' + id + 'lake)'} />
      {[44, 34, 55, 24, 35, 16, 11].map((n, j) => (
        <path
          key={j}
          d={'M' + ((i === 1 ? 99 : 290) - n / 2 + (j % 2 ? 5 : -5)) + ' ' + (121 + j * 7) + 'h' + n}
          stroke="#ffedb9"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity={0.85 - j * 0.09}
        />
      ))}
      {Array.from({ length: 23 }, (_, j) => (
        <path
          key={j}
          d={'M' + ((j * 137) % 420) + ' ' + (120 + ((j * 67) % 65)) + 'h' + (5 + (j % 4) * 7)}
          stroke="white"
          strokeWidth="1.4"
          opacity=".4"
        />
      ))}
      {i === 0 ? (
        <g>
          <path d="M0 77 38 86 57 93 107 96 138 119 196 129 202 139 0 145Z" fill="#157b82" />
          <path d="M0 96 41 104 67 114 92 112 145 132 162 139 182 143H0Z" fill="#14506f" />
          <path d="M72 98 78 43H92L98 98Z" fill="#fff8df" />
          <path d="M77 54H93L94 64H76ZM75 75H95L96 85H74Z" fill="#f67056" />
          <path d="M75 43V33H95V43ZM82 98V89H88V98Z" fill="#244566" />
          <path d="M78 36H92V41H78Z" fill="#ffd577" />
          <path d="M70 33 85 23 100 33Z" fill="#ea604d" />
          <path d="M217 154H244L239 161H223Z" fill="#173c68" />
          <path d="M232 151V122L218 151ZM235 151V133L243 151Z" fill="white" />
          <path d="M0 164Q59 131 146 186H0ZM420 142Q377 145 345 186H420Z" fill="#113e59" />
        </g>
      ) : (
        <g>
          <path d="M0 115Q55 115 109 186H0ZM420 120Q342 120 275 186H420Z" fill={deep} />
          {[4, 23, 40, 58, 77, 344, 363, 394, 412].map((x, j) => (
            <path
              key={x}
              transform={
                'translate(' +
                x +
                ' ' +
                (j < 5 ? 110 + j * 11 : 128 + (8 - j) * 9) +
                ') scale(' +
                (1 - (j % 3) * 0.14) +
                ')'
              }
              d="M0-57 14-29H8L18-12H10L24 9H3V28H-3V9H-24L-10-12H-18L-8-29H-14Z"
              fill={deep}
            />
          ))}
          <path
            d="M0 152 46 164 89 186H0ZM420 154 348 164 310 186H420Z"
            fill={i === 2 ? '#241d45' : '#233c54'}
          />
        </g>
      )}
    </svg>
  )
}

export default function TravelCarousel() {
  const [current, go] = useState(0)
  const [saved, save] = useState<number[]>([])
  const liked = saved.includes(current)
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .travel-name{animation:travel-caption var(--yuani-duration-slow) var(--yuani-ease-out)}
    .travel-save[aria-pressed=true] svg{animation:travel-pulse .35s var(--yuani-ease-out)}
    @keyframes travel-caption{from{opacity:0;translate:0 4px}}
    @keyframes travel-pulse{0%{scale:.8} 40%{scale:1.25}}
   }
  `}</style>
      <div style={row}>
        <MapPin size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>周末去哪里</strong>
        <Badge tone="primary">已收藏 {saved.length}</Badge>
      </div>
      <Carousel
        aria-label="周末旅行画册"
        items={places.map((place, i) => ({ label: place.name, content: <Postcard i={i} /> }))}
        current={current}
        onChange={go}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div key={current} className="travel-name">
          <strong style={{ fontSize: 16 }}>{places[current].name}</strong>
          <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 4 }}>
            {places[current].route}
          </div>
        </div>
        <Button
          className="travel-save"
          variant="secondary"
          aria-pressed={liked}
          onClick={() => save(liked ? saved.filter((n) => n !== current) : [...saved, current])}
        >
          <Heart
            aria-hidden
            size={16}
            fill={liked ? 'currentColor' : 'none'}
            color={liked ? 'var(--yuani-danger-text)' : 'currentColor'}
          />
          {liked ? '取消收藏' : '收藏'}
        </Button>
      </div>
    </Card>
  )
}
