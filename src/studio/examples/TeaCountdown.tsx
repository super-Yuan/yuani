import { useState } from 'react'
import { Leaf, Pause, Play, RotateCcw } from 'lucide-react'
import { Button, Card, Countdown, Progress, Segmented } from '../../lib/Primitives.tsx'

const teas = [
  { name: '龙井', duration: 45, color: '#b6c650', bg: '#f3f8dc', ink: '#517b5e' },
  { name: '乌龙', duration: 30, color: '#d9944b', bg: '#fff3de', ink: '#ae5c23' },
  { name: '红茶', duration: 60, color: '#ae4f2f', bg: '#feebe6', ink: '#952f28' },
]
const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' } as const
export default function TeaCountdown() {
  const [type, choose] = useState(teas[0].name)
  const tea = teas.find((t) => t.name === type)!
  const [round, reset] = useState(0)
  const [left, tick] = useState(tea.duration)
  const [phase, set] = useState<'idle' | 'paused' | 'brewing' | 'finished'>('idle')
  const running = phase === 'brewing'
  function prepare(next = tea.name) {
    choose(next)
    set('idle')
    tick(teas.find((t) => t.name === next)!.duration)
    reset((v) => v + 1)
  }
  function toggle() {
    if (phase === 'finished') prepare()
    set(running ? 'paused' : 'brewing')
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
  @media(prefers-reduced-motion:no-preference){
   .tea-count-art,.tea-count-art :is(ellipse,path){transition:fill .45s,background-color .45s,color .45s}
   .tea-count-art[data-brewing] .tea-steam{animation:tea-warmth 2.2s ease-in-out infinite}
   .tea-count-art[data-brewing] .tea-steam:nth-child(2){animation-delay:-.75s}
   .tea-count-art[data-brewing] .tea-steam:nth-child(3){animation-delay:-1.4s}
   @keyframes tea-warmth{0%,100%{opacity:.08;translate:0 3px}50%{opacity:.85;translate:1px -3px}}
  }`}</style>
      <div style={row}>
        <Leaf size={18} aria-hidden color="var(--yuani-success-text)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>泡茶计时</strong>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {tea.name} · {tea.duration} 秒
        </span>
      </div>
      <Segmented
        block
        aria-label="茶叶种类"
        options={teas.map((t) => t.name)}
        value={type}
        onChange={prepare}
      />
      <div
        className="tea-count-art"
        data-brewing={running || undefined}
        style={{
          ...row,
          gap: 16,
          borderRadius: 12,
          justifyContent: 'center',
          padding: 12,
          background: tea.bg,
          color: tea.ink,
        }}
      >
        <svg width="84" height="92" viewBox="0 0 112 116" aria-hidden>
          <ellipse cx="56" cy="99" rx="53" ry="11" fill="currentColor" opacity=".2" />
          <ellipse cx="56" cy="94" rx="53" ry="11" fill="#fffef8" />
          <ellipse cx="56" cy="94" rx="42" ry="7" fill="currentColor" opacity=".28" />
          <path d="M13 50c3 22 13 41 31 46h24c19-8 29-24 31-46Z" fill="currentColor" />
          <ellipse cx="56" cy="49" rx="43" ry="13" fill="#fffef8" />
          <ellipse cx="56" cy="49" rx="37" ry="9" fill={tea.color} />
          <path
            d="M29 46q11-5 26-3M77 54l4-1"
            fill="none"
            stroke="#fff5bf"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M37 43q12 5 15 11c-11-1-14-5-15-11ZM50 51q4-8 14-7c-3 5-8 7-14 7Z" fill="#567645" />
          <g stroke="currentColor" opacity=".6" fill="none" strokeWidth="3" strokeLinecap="round">
            {[38, 55, 72].map((x, i) => (
              <path key={x} className="tea-steam" d={'M' + x + ' 30q5-6 0-11t0-' + (i === 1 ? 13 : 8)} />
            ))}
          </g>
          <g fill="#fff" opacity=".8">
            {[32, 44, 56, 68, 80].map((x) => (
              <path key={x} d={'M' + x + ' 66q-4 9 4 13q5-5-4-13Z'} />
            ))}
          </g>
        </svg>
        <div style={{ display: 'grid', gap: 4 }}>
          <Countdown
            key={round}
            duration={tea.duration}
            running={running}
            onTick={tick}
            onFinish={() => set('finished')}
            aria-label="冲泡剩余时间"
            style={{ fontSize: 30, color: '#202c39' }}
          />
          <span role="status" style={{ color: '#394454', fontSize: 13 }}>
            {{ idle: '等待冲泡', brewing: '茶叶舒展中', paused: '已暂停', finished: '可以出汤了' }[phase]}
          </span>
        </div>
      </div>
      <Progress
        value={tea.duration - left}
        max={tea.duration}
        aria-label="冲泡进度"
        showLabel={false}
        tone="success"
      />
      <div style={row}>
        <Button onClick={toggle} style={{ flex: 1 }}>
          {running ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {{ idle: '开始冲泡', brewing: '暂停', paused: '继续', finished: '再泡一杯' }[phase]}
        </Button>
        <Button variant="secondary" onClick={() => prepare()} disabled={phase === 'idle'}>
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
      </div>
    </Card>
  )
}
