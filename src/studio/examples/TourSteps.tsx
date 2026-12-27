import { useState } from 'react'
import { Heart, Landmark } from 'lucide-react'
import { Badge, Button, Card, Steps } from '../../lib/Primitives.tsx'

const stops = [
  { title: '青瓷馆', piece: '梅子青釉瓶', origin: '南宋 · 龙泉窑', paper: '#e6f5f0', ink: '#236963' },
  { title: '扇画馆', piece: '竹影折扇', origin: '明代 · 苏州', paper: '#fff2dc', ink: '#8f4b26' },
  { title: '织锦馆', piece: '菱纹云锦', origin: '清代 · 南京', paper: '#eff0ff', ink: '#5745ad' },
]

function Exhibit({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 120 110" width="94" height="88" aria-hidden>
      {index === 0 ? (
        <g fill="currentColor">
          <path d="M48 12h24v5c-6 6-6 17 3 22 18 9 13 21 5 38l-4 16H44l-4-16c-8-17-13-29 5-38 9-5 9-16 3-22z" />
          <path
            d="M46 46c-8 9-5 12-1 23M55 23v8"
            fill="none"
            stroke="white"
            opacity=".55"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M44 96h32v3H44zM45 8h30v3H45z" />
        </g>
      ) : index === 1 ? (
        <g fill="currentColor">
          <path d="M3 47Q60-10 117 47L89 71Q60 44 31 71Z" opacity=".85" />
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d="M60 93V22"
              stroke="currentColor"
              strokeWidth="1.8"
              transform={'rotate(' + (i - 4) * 12 + ' 60 93)'}
            />
          ))}
          <circle cx="60" cy="93" r="4" />
          <path d="M53 47l6-10 3 7 9-7-7 13Z" fill="white" opacity=".8" />
        </g>
      ) : (
        <g fill="currentColor">
          <rect x="17" y="8" width="86" height="90" rx="4" />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d="M0 -9L9 0 0 9 -9 0Z"
              fill="white"
              opacity={(i + Math.floor(i / 4)) % 2 ? '.86' : '.36'}
              transform={'translate(' + (30 + (i % 4) * 20) + ' ' + (23 + Math.floor(i / 4) * 20) + ')'}
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={'M' + (20 + i * 8) + ' 99v6'} stroke="currentColor" strokeWidth="3" />
          ))}
        </g>
      )}
    </svg>
  )
}

export default function TourSteps() {
  const [step, go] = useState(0)
  const [liked, save] = useState<number[]>([])
  const active = liked.includes(step)
  const stop = stops[step]
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .tour-stop{transition:background-color .32s}
    .tour-stop > *{animation:tour-unfold var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
    .tour-stop > div{animation-delay:48ms}
    @keyframes tour-unfold{from{translate:6px 0;scale:.96;opacity:0}}
   }
  `}</style>
      <div style={row}>
        <Landmark size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>工艺馆导览</strong>
        <Badge tone="primary">已收藏 {liked.length}</Badge>
      </div>
      <Steps aria-label="展馆路线" items={stops} current={step} onChange={go} />
      <div
        className="tour-stop"
        style={{
          ...row,
          justifyContent: 'center',
          padding: '14px 8px',
          borderRadius: 12,
          backgroundColor: stop.paper,
          color: stop.ink,
        }}
      >
        <Exhibit key={step} index={step} />
        <div key={stop.title} role="status">
          <strong style={{ fontSize: 17 }}>{stop.piece}</strong>
          <div style={{ fontSize: 13, marginTop: 5 }}>{stop.origin}</div>
        </div>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          aria-pressed={active}
          onClick={() => save(active ? liked.filter((i) => i !== step) : [...liked, step])}
        >
          <Heart
            size={15}
            aria-hidden
            fill={active ? 'currentColor' : 'none'}
            color={active ? 'var(--yuani-danger-text)' : 'currentColor'}
          />
          {active ? '已收藏' : '收藏'}
        </Button>
        <Button onClick={() => go((step + 1) % stops.length)}>
          {step === stops.length - 1 ? '返回起点' : '下一站'}
        </Button>
      </div>
    </Card>
  )
}
