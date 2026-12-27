import { useState, useRef } from 'react'
import { Film, ChevronLeft, ChevronRight } from 'lucide-react'
import { Scrollbar, Card, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const shots = [
  ['原野', '#f2d997', '#6e987c', '#235555'],
  ['晨雾', '#bedaec', '#849cc1', '#405775'],
  ['日照', '#ffd4a9', '#c47164', '#663e63'],
  ['雪峰', '#e5dbfb', '#9797dc', '#4a4b7d'],
  ['灯塔', '#99dcf5', '#4496b9', '#194374'],
  ['夜航', '#484978', '#6a70ae', '#252949'],
]
function Frame({ index }: { index: number }) {
  const [, sky, hill, land] = shots[index]
  const water = index > 3
  return (
    <svg aria-hidden width="100%" viewBox="0 0 380 168" style={{ display: 'block' }}>
      <rect width="380" height="168" fill={sky} />
      <circle cx={64 + (index % 4) * 64} cy={38 + index * 7} r={index === 5 ? 20 : 34} fill="#fff6c7" />
      <path d={'M0 110L' + (80 + (index % 3) * 66) + ' 44L255 110L329 68L380 97V168H0'} fill={hill} />
      <path d={water ? 'M0 99H380V168H0Z' : 'M0 66Q122 178 380 80V168H0Z'} fill={land} />
      {water ? (
        <g>
          <path
            stroke={sky}
            strokeWidth="2"
            strokeLinecap="round"
            d="M32 123H123M179 112H220M222 143H354M19 155H80"
          />
          {index === 4 ? (
            <>
              <path d="M260 111L267 34H285L292 111Z" fill="white" />
              <path d="M262 35L276 21L290 35ZM265 54H287V64H265ZM263 81H289V90H263Z" fill="#e65e47" />
            </>
          ) : (
            <path d="M175 64V108H150ZM181 76V108H201ZM142 111H209L201 120H150Z" fill="#fff6c7" />
          )}
        </g>
      ) : (
        <g fill={land}>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              transform={
                'translate(' +
                (i * 45 + index * 13) +
                ' 138) scale(' +
                (0.5 + ((i * 7 + index) % 5) / 5) +
                ')'
              }
              d="M-16 0L-6-26H-12L0-58L12-26H6L16 0Z"
            />
          ))}
        </g>
      )}
      <path
        d="M206 26q6-3 11 4 5-8 12-6M237 34q6-3 9 3 3-6 10-5"
        fill="none"
        stroke={index === 5 ? sky : land}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
export default function FilmScroll() {
  const [current, select] = useState(0)
  const strip = useRef<HTMLDivElement>(null)
  function show(index: number) {
    const reel = strip.current!
    const shot = reel.querySelectorAll('button')[index]
    const offset = shot.getBoundingClientRect().left - reel.getBoundingClientRect().left
    reel.scrollTo({
      left: reel.scrollLeft + offset - (reel.clientWidth - shot.offsetWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
    select(index)
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.film-scroll-frame{animation:film-scroll-in .45s var(--yuani-ease-out)}@keyframes film-scroll-in{from{opacity:.35;scale:1.04}}}`}</style>
      <div style={row}>
        <Film size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>胶片长卷</strong>
        <span style={muted}>0{current + 1} / 06</span>
      </div>
      <div style={{ overflow: 'hidden', borderRadius: 12 }}>
        <div key={current} role="img" aria-label={shots[current][0]} className="film-scroll-frame">
          <Frame index={current} />
        </div>
      </div>
      <Scrollbar axis="horizontal" ref={strip} height={80} aria-label="胶片缩略图">
        <div style={{ display: 'flex', gap: 8, padding: 4 }}>
          {shots.map(([name], i) => (
            <Button
              key={name}
              aria-label={'查看' + name}
              aria-pressed={i === current}
              variant={i === current ? 'primary' : 'secondary'}
              style={{ width: 96, padding: 3, height: 52, overflow: 'hidden' }}
              onClick={() => show(i)}
            >
              <Frame index={i} />
            </Button>
          ))}
        </div>
      </Scrollbar>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" aria-label="上一帧" disabled={!current} onClick={() => show(current - 1)}>
          <ChevronLeft size={16} aria-hidden />
        </Button>
        <strong role="status">{shots[current][0]}</strong>
        <Button
          variant="secondary"
          aria-label="下一帧"
          disabled={current === shots.length - 1}
          onClick={() => show(current + 1)}
        >
          <ChevronRight size={16} aria-hidden />
        </Button>
      </div>
    </Card>
  )
}
