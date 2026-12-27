import { useId, useRef, useState } from 'react'
import { Compass, MapPin, Bookmark } from 'lucide-react'
import { Anchor, Badge, Button, Card } from '../../lib/Primitives.tsx'

const stops = [
  ['海湾', '蓝湾灯塔', '清晨 06:30', '沿着木栈道走到防波堤，等第一班渔船穿过浅蓝色的雾。'],
  ['松林', '北坡松径', '午后 14:00', '在溪流转弯的地方铺开野餐布，松针落在了手帐的折页里。'],
  ['夕照', '暮色山谷', '傍晚 18:20', '抵达山顶时，远方的海面只剩下一线金色。'],
]
const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const
export default function JourneyAnchor() {
  const id = useId(),
    scroll = useRef<HTMLDivElement>(null)
  const items = stops.map(([label], i) => ({ id: id + i, label }))
  const [current, setCurrent] = useState(id + '0')
  const [saved, save] = useState<string[]>([])
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
      <style>{`
 .journey-stops:focus-visible,.journey-stops>div:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:-2px;border-radius:10px}
 @media(prefers-reduced-motion:no-preference){
  .journey-stops .journey-cover{transition:scale .65s var(--yuani-ease-out)}
  .journey-stops [data-active] .journey-cover{scale:1.045}
  .journey-stops [aria-pressed=true] svg{animation:journey-bookmark .32s var(--yuani-ease-out)}
  @keyframes journey-bookmark{40%{scale:1.16;translate:0 -3px}}
 }
 `}</style>
      <div style={row}>
        <Compass size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>山海一日游</strong>
        <Badge tone="primary">第 {items.findIndex((item) => item.id === current) + 1} 站</Badge>
      </div>
      <Anchor items={items} aria-label="沿途站点" container={scroll} onChange={setCurrent} />
      <div
        ref={scroll}
        className="journey-stops"
        role="region"
        aria-label="旅行手帐"
        tabIndex={0}
        style={{
          height: 264,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--yuani-border) transparent',
        }}
      >
        {stops.map(([, name, time, text], i) => {
          const marked = saved.includes(name)
          return (
            <div
              key={name}
              id={items[i].id}
              data-active={current === items[i].id || undefined}
              style={{
                boxSizing: 'border-box',
                minHeight: '100%',
                display: 'grid',
                gap: 10,
                padding: '2px 6px 16px 2px',
                alignContent: 'start',
              }}
            >
              <div style={{ borderRadius: 10, overflow: 'hidden' }}>
                <Landscape scene={i} />
              </div>
              <div style={row}>
                <MapPin aria-hidden size={15} color="var(--yuani-primary)" />
                <strong style={{ marginRight: 'auto', fontSize: 16 }}>{name}</strong>
                <span style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>{time}</span>
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--yuani-muted)' }}>{text}</div>
              <Button
                variant="secondary"
                style={{ justifySelf: 'start' }}
                aria-pressed={marked}
                aria-label={(marked ? '取消收藏' : '收藏') + name}
                onClick={() => save(marked ? saved.filter((entry) => entry !== name) : [...saved, name])}
              >
                <Bookmark size={15} fill={marked ? 'currentColor' : 'none'} aria-hidden />
                {marked ? '已收藏' : '收藏这站'}
              </Button>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

function Landscape({ scene }: { scene: number }) {
  const sky = useId()
  const [high, low, horizon, middle, front] = [
    ['#85cdf9', '#edfdf9', '#89bcca', '#2985aa', '#115c70'],
    ['#97dcd8', '#ffedb5', '#8fb9aa', '#4d937d', '#256257'],
    ['#ffb784', '#ffe7ba', '#ea9878', '#c45c57', '#773d59'],
  ][scene]
  return (
    <svg
      className="journey-cover"
      aria-hidden
      style={{ display: 'block', width: '100%' }}
      viewBox="0 0 420 120"
    >
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor={high} />
          <stop offset=".7" stopColor={low} />
        </linearGradient>
      </defs>
      <rect width="420" height="120" fill={'url(#' + sky + ')'} />
      <circle
        cx={scene === 0 ? 109 : 306}
        cy={scene === 2 ? 65 : 42}
        r={scene === 2 ? 34 : 24}
        fill="#fff8ce"
      />
      <path d="M0 75 62 47 145 76 202 42 275 67 381 38 420 49V120H0Z" fill={horizon} />
      <path d="M0 32Q85 84 179 75T420 51V120H0Z" fill={middle} />
      {scene === 0 ? (
        <g>
          <path fill="#47b7d3" d="M0 73H420V120H0Z" />
          <path fill="#faf5d6" d="M30 82h128l-70 3Zm13 12h147l-75 2Zm98 12h63l-43 2Z" />
          <path fill="#fffcef" d="M293 16H314L321 80H287Z" />
          <path fill="#e56143" d="M291 34H316L318 49H289ZM287 19L303 7 320 19Z" />
          <path stroke={front} d="M288 27H319M299 20v5M306 20v5" strokeWidth="3" />
          <path fill={front} d="M420 54L388 67 337 72 290 66 259 78 218 89 290 95 323 88 394 114 420 104Z" />
          <path fill="#fff" d="M185 74h20l-2 4h-14Zm10-22v19h-10Zm3 6 6 13h-6Z" />
        </g>
      ) : (
        <g>
          <path fill={front} d="M0 76 144 101 218 95 420 72V120H0Z" />
          {Array.from({ length: 27 }, (_, i) => (
            <path
              key={i}
              d="M0 0L-9 13H-5L-12 23H-8L-16 34H16L8 23H12L5 13H9Z"
              fill={front}
              transform={
                'translate(' +
                i * 16 +
                ' ' +
                (72 + Math.sin(i * 2.27) * 17) +
                ') scale(' +
                (1 + Math.sin(i * 0.6) * 0.48) +
                ')'
              }
            />
          ))}
          <path d="M48 120Q82 103 179 96T223 78Q275 91 188 101T133 120Z" fill={low} />
        </g>
      )}
      <path
        fill="none"
        stroke={front}
        strokeLinecap="round"
        strokeWidth="1.6"
        d="m172 26q7 0 10 5 2-5 9-6m6-7q5 0 7 4 2-3 6-3m-58 15q4-1 7 2 1-3 8-3"
      />
    </svg>
  )
}
