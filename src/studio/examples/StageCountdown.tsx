import { useState } from 'react'
import { ArrowRight, Mic, Play, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Countdown } from '../../lib/Primitives.tsx'

const script = [
  { title: '01 · 开场', cue: '如果给你一分钟，你会怎样介绍自己的城市？' },
  { title: '02 · 故事', cue: '从清晨的第一班轮渡，讲到黄昏的最后一道光。' },
  { title: '03 · 收束', cue: '邀请大家写下自己最想带走的一段城市记忆。' },
]
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
export default function StageCountdown() {
  const [phase, set] = useState<'idle' | 'running' | 'live'>('idle')
  const [remaining, tick] = useState(5)
  const [index, show] = useState(0)
  const [round, reset] = useState(0)
  const live = phase === 'live'
  function prepare() {
    set('idle')
    tick(5)
    show(0)
    reset((n) => n + 1)
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   .stage-prompt{display:grid;gap:12px;justify-items:center;color:white;text-align:center;padding:20px}
   @media(prefers-reduced-motion:no-preference){
    .stage-prompt{animation:stage-prompt-in var(--yuani-duration-slow) var(--yuani-ease-out)}
    .stage-ring[data-running]{animation:stage-elapse 5s linear both}
    @keyframes stage-elapse{from{stroke-dashoffset:0}to{stroke-dashoffset:100}}
    .stage-beam{transition:rotate .95s var(--yuani-ease-out),opacity .55s}
    @keyframes stage-prompt-in{from{opacity:.1;translate:0 12px;scale:.98}}
   }
  `}</style>
      <div style={row}>
        <Mic aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>上台预备</strong>
        <span role="status">
          <Badge tone={live ? 'success' : 'primary'}>
            {live ? '演讲中' : phase === 'idle' ? '待开始' : '即将登场'}
          </Badge>
        </span>
      </div>
      <div
        style={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          isolation: 'isolate',
          minHeight: 194,
          borderRadius: 12,
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at 50% 110%,#223d86,#121b42 66%)',
        }}
      >
        <svg
          viewBox="0 0 420 194"
          aria-hidden
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: -1 }}
        >
          {[-1, 1].map((side) => (
            <g key={side} transform={side === 1 ? 'translate(420,0) scale(-1,1)' : ''}>
              <path
                className="stage-beam"
                fill="#77d9ff"
                d="M26 0H58L137 187H-49Z"
                style={{
                  transformOrigin: '42px 0',
                  rotate: phase === 'running' ? '-24deg' : '-6deg',
                  opacity: live ? 0.06 : 0.16,
                }}
              />
              <rect fill="#a1e4ff" x="26" y="0" width="32" height="5" rx="2" />
              {Array.from({ length: 10 }, (_, i) => (
                <path
                  key={i}
                  stroke="#89a5ff"
                  opacity=".52"
                  strokeLinecap="round"
                  strokeWidth="4"
                  d={'M' + (7 + i * 11) + ' 194v-' + (4 + ((i * 29) % 22))}
                />
              ))}
            </g>
          ))}
        </svg>
        {live ? (
          <div className="stage-prompt" key={index} aria-live="polite">
            <span style={{ color: '#b9dafe', fontSize: 13 }}>{script[index].title}</span>
            <strong style={{ fontSize: 18, maxWidth: 320, lineHeight: 1.65 }}>{script[index].cue}</strong>
          </div>
        ) : (
          <div
            style={{ display: 'grid', placeItems: 'center', position: 'relative', width: 130, height: 130 }}
          >
            <svg
              viewBox="0 0 130 130"
              aria-hidden
              style={{ position: 'absolute', inset: 0, width: '100%' }}
              fill="none"
              strokeWidth={4}
            >
              <circle cx="65" cy="65" r="62" stroke="#ffffff2b" />
              <circle
                key={round}
                className="stage-ring"
                data-running={phase === 'running' || undefined}
                cx="65"
                cy="65"
                r="62"
                stroke="#75e5f1"
                strokeLinecap="round"
                transform="rotate(-90 65 65)"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - remaining * 20}
              />
            </svg>
            <div style={{ display: 'grid', justifyItems: 'center', color: '#d0e8ff', fontSize: 13 }}>
              <Countdown
                key={round}
                duration={5}
                running={phase === 'running'}
                format="seconds"
                aria-label="上台倒计时"
                onTick={tick}
                onFinish={() => set('live')}
                style={{ fontSize: 52, color: 'white', lineHeight: 1.1 }}
              />
              <span>秒后上台</span>
            </div>
          </div>
        )}
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        城市印象 · {live ? '提示卡 ' + (index + 1) + ' / 3' : '倒计时结束后显示演讲提示卡。'}
      </span>
      <div style={row}>
        {phase === 'idle' && (
          <Button style={{ flex: 1 }} onClick={() => set('running')}>
            <Play aria-hidden size={15} />
            开始倒计时
          </Button>
        )}
        {live && (
          <Button style={{ flex: '1 1 auto' }} onClick={() => show((index + 1) % script.length)}>
            {index === 2 ? '首张' : '下一张'}
            <ArrowRight size={15} aria-hidden />
          </Button>
        )}
        {phase !== 'idle' && (
          <Button variant="secondary" style={{ flex: '1 1 auto' }} onClick={prepare}>
            <RotateCcw size={15} aria-hidden />
            {live ? '重新准备' : '取消倒计时'}
          </Button>
        )}
      </div>
    </Card>
  )
}
