import { useId, useState } from 'react'
import { ArrowDown, ArrowUp, Bookmark, Clock3, MapPin, Route } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

export default function TrailStory() {
  const [saved, save] = useState(false)
  const [open, expand] = useState(false)
  const detail = useId()
  return (
    <Card style={{ overflow: 'hidden', padding: 0 }}>
      <style>{`
      @media (prefers-reduced-motion: no-preference) {
        .trail-cover svg, .trail-boat {transition: transform 700ms var(--yuani-ease-out)}
        .trail-cover:hover svg {transform: scale(1.04)}
        .trail-cover:hover .trail-boat {transform: translateX(-9px)}
        .trail-route {transition: grid-template-rows var(--yuani-duration-slow) var(--yuani-ease-out)}
        .trail-save[aria-pressed=true] svg {animation: trail-bookmark .36s var(--yuani-ease-out)}
        @keyframes trail-bookmark { 35% { transform: translateY(-3px) scale(1.15) } }
      }`}</style>
      <div className="trail-cover" style={{ overflow: 'hidden' }}>
        <Lake />
      </div>
      <div style={{ padding: 'var(--yuani-space-5)', display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 19 }}>松湖环线徒步</strong>
          <Badge tone="success">入门级</Badge>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 18px',
            color: 'var(--yuani-muted)',
            fontSize: 13,
          }}
        >
          {(
            [
              [MapPin, '松林码头'],
              [Route, '6.4 公里'],
              [Clock3, '约 2 小时'],
            ] as const
          ).map(([Icon, text]) => (
            <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Icon size={15} />
              {text}
            </span>
          ))}
        </div>
        <div>
          <div
            id={detail}
            className="trail-route"
            aria-hidden={!open}
            style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr' }}
          >
            <div style={{ overflow: 'hidden' }}>
              <div style={{ paddingBottom: 16, lineHeight: 1.8 }}>
                从松林码头向北出发，沿东岸木栈道步行 2.8 公里到观景台。穿过落叶松林，沿西岸小径回到码头。
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              className="trail-save"
              aria-pressed={saved}
              onClick={() => save(!saved)}
              style={{
                borderColor: 'var(--yuani-border)',
                color: saved ? 'var(--yuani-primary)' : undefined,
              }}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
              {saved ? '已收藏' : '收藏'}
            </Button>
            <Button aria-expanded={open} aria-controls={detail} onClick={() => expand(!open)}>
              {open ? '收起路线' : '查看路线'}
              {open ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

// 封面随卡片缩放，无需加载外部图片。
function Lake() {
  const id = useId()
  return (
    <svg viewBox="0 0 480 166" aria-hidden style={{ display: 'block', width: '100%' }}>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor="#91c9f6" />
          <stop offset=".75" stopColor="#ffe7c9" />
        </linearGradient>
        <linearGradient id={id + 'lake'} x2=".3" y2="1">
          <stop stopColor="#85e0d7" />
          <stop offset="1" stopColor="#2193b6" />
        </linearGradient>
        <path
          id={id + 'fir'}
          d="M0 0 -4 13 -2 12 -7 22 -4 21 -10 32 -6 30 -13 43 13 43 6 30 10 32 4 21 7 22 2 12 4 13Z"
        />
      </defs>
      <rect width="480" height="166" fill={`url(#${id}sky)`} />
      <circle cx="325" cy="49" r="26" fill="#fff6d8" />
      <path
        fill="#fffaf0"
        opacity=".82"
        d="M20 32h105l-40-4q-9-9-15-4-18-17-32 4Zm291 8h128l-26-4q-15-13-26-5-21-20-44 4Z"
      />
      <path fill="#839dca" d="M0 97 87 44 128 58 206 17 236 40 253 34 310 70 380 51 480 85V116H0Z" />
      <path
        fill="#faf8f0"
        d="m128 58 78-41 30 23 17-6 32 21-28-10-5 5-17-4-10 5-13-12-11 9 3-11-21 11-4-4Zm-69 3 28-17 32 12-29-4-4 6-5-5Z"
      />
      <path
        fill="#587caf"
        d="m98 101 63-21 30-26 15-12-9 26 16-5 8-14 8 9 8-5 7 8 13-12 49 34 53-21 121-15v61Z"
      />
      <path
        fill="#3a7294"
        d="M0 36 35 48 74 72 102 74 145 89 181 94 228 83 246 87 290 73 323 79 374 68 417 43 480 32V109H0Z"
      />
      <path
        fill="#215771"
        d="M0 54 54 73 88 88 142 95 165 103 255 103 328 90 353 79 384 75 440 48 480 46V112H0Z"
      />
      <rect y="102" width="480" height="64" fill={`url(#${id}lake)`} />
      <path fill="#4596b3" d="M0 102h149l-42 6 10 3-42 5 34 3-109 14Zm292 0h188v31l-110-16 37-3-64-4 22-3Z" />
      <path
        stroke="#cefff4"
        strokeLinecap="round"
        opacity=".7"
        d="M93 108h94m15 0h36m-46 5h93m-120 12h62m81-5h42m-182 15h18m5 0h29m66 11h110m7 0h15m-75 10h28"
      />
      <g className="trail-boat">
        <path fill="white" d="m278 96-21 34h21Z" />
        <path fill="#ff9657" d="m280 103 12 26h-12Z" />
        <path fill="#163657" d="M254 132h42l-8 5h-27Z" />
        <path stroke="#b9eee1" d="M253 139h46m-32 3h20" />
      </g>
      <path
        fill="#123d50"
        d="M0 90 60 109 75 122 125 138 150 153 210 166H0ZM480 107l-58 27-32 22-47 10h137Z"
      />
      {[0, 20, 36, 60, 77, 99, 125, 147, 387, 408, 426, 447, 474].map((x, i) => (
        <use
          key={x}
          href={'#' + id + 'fir'}
          fill={i % 3 === 0 ? '#103344' : '#113e50'}
          transform={`translate(${x} ${[24, 51, 53, 64, 92, 91, 104, 128, 135, 103, 110, 71, 44][i]}) scale(${[2.5, 1.8, 1.7, 1.6, 1, 1.3, 1.1, 0.7, 0.55, 1.2, 0.8, 1.5, 2.1][i]})`}
        />
      ))}
      <path
        d="M267 23q6-1 10 4 2-5 9-6m-2 11q4-1 6 2 2-4 6-4"
        stroke="#315377"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  )
}
