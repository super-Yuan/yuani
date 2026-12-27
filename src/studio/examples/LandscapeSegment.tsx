import { useId, useState } from 'react'
import { Bookmark, Moon, PanelsTopLeft, Sun, Sunrise } from 'lucide-react'
import { Badge, Button, Card, Segmented } from '../../lib/Primitives.tsx'

const scenes = [
  {
    value: '晨光',
    label: '晨光',
    icon: <Sunrise size={15} />,
    caption: '日出 · 06:20',
    sky: '#f3a085',
    light: '#ffe4af',
    hill: '#836696',
    city: '#51507d',
    shade: '#26375e',
    sun: [91, 89],
  },
  {
    value: '午后',
    label: '午后',
    icon: <Sun size={15} />,
    caption: '晴朗 · 14:30',
    sky: '#6ac4f7',
    light: '#fff5d5',
    hill: '#70b9bc',
    city: '#278490',
    shade: '#154866',
    sun: [231, 42],
  },
  {
    value: '夜色',
    label: '夜色',
    icon: <Moon size={15} />,
    caption: '星空 · 21:05',
    sky: '#172456',
    light: '#a087df',
    hill: '#473d84',
    city: '#302e62',
    shade: '#141b43',
    sun: [326, 64],
  },
]
const row = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } as const

export default function LandscapeSegment() {
  const uid = useId()
  const [time, setTime] = useState('晨光')
  const [saved, setSaved] = useState<string[]>([])
  const scene = scenes.find((v) => v.value === time)!
  const night = time === '夜色'
  const liked = saved.includes(time)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
  .window-view :is(rect,g,path,circle) {transition:fill .7s,opacity .7s}
  .window-view stop {transition:stop-color .7s}
  .window-view .window-sun{transition:transform .75s var(--yuani-ease-out)}
  .window-view .window-balloon{transition:transform .86s var(--yuani-ease-out)}
  .window-bookmark[aria-pressed=true] svg{animation:window-mark .32s var(--yuani-ease-out)}
  @keyframes window-mark{from{translate:0 4px;scale:.8}60%{scale:1.14}}
 }`}</style>
      <div style={row}>
        <PanelsTopLeft aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>窗外光景</strong>
        <Badge tone="primary">已收藏 {saved.length} / 3</Badge>
      </div>
      <Segmented block aria-label="时段" value={time} onChange={setTime} options={scenes} />
      <svg
        className="window-view"
        viewBox="0 0 420 184"
        role="img"
        aria-label={time + '的山城和热气球'}
        style={{ width: '100%', display: 'block', borderRadius: 12 }}
      >
        <defs>
          <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor={scene.sky} />
            <stop offset="1" stopColor={scene.light} />
          </linearGradient>
        </defs>
        <rect width="420" height="146" fill={'url(#' + uid + ')'} />
        <g
          className="window-sun"
          fill="#fff9d7"
          style={{ transform: 'translate(' + scene.sun[0] + 'px,' + scene.sun[1] + 'px)' }}
        >
          <circle r="36" opacity=".28" />
          <circle r="24" />
          <circle r="20" cx="10" cy="-7" fill="#374078" opacity={night ? 1 : 0} />
        </g>
        <g opacity={night ? 1 : 0} fill="white">
          {Array.from({ length: 48 }, (_, i) => (
            <circle key={i} cx={(i * 137) % 420} cy={4 + ((i * i * 23) % 93)} r={i % 5 === 0 ? 1.3 : 0.7} />
          ))}
          <path d="m209 31 43-17-39 19Zm-118 6 1 4 4 1-4 1-1 4-1-4-4-1 4-1z" />
        </g>
        <path
          fill="#ffffff"
          opacity={night ? 0 : 0.65}
          d="M29 54h95q-6-7-21-6c-7-22-35-25-44-3q-17-4-30 9ZM285 78h101q-6-7-23-8c-9-21-36-19-41-1q-23-4-37 9Z"
        />
        <path fill={scene.hill} d="M0 78 60 115 153 66 246 129 342 90 420 120V170H0Z" />
        <path fill={scene.city} d="M0 138 96 106 173 135 260 91 320 116 420 64V162H0Z" />
        <g fill={scene.shade}>
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i} transform={'translate(' + (i * 18 - 4) + ' ' + (115 + ((i * 17) % 34)) + ')'}>
              <path d="M0 8 9 1 18 8V72H0Z" />
              <path
                d="M4 15h3v5H4Zm7 0h3v5h-3Zm0 9h3v5h-3ZM4 31h3v5H4Z"
                fill="#ffe093"
                opacity={night || i % 4 === 0 ? 1 : 0.3}
              />
            </g>
          ))}
          <path d="M78 133V94L88 65 98 94V150H78Z" />
          <circle cx="88" cy="104" r="6" fill="#ffe9bc" />
        </g>
        <g
          className="window-balloon"
          style={{
            transform:
              'translate(' +
              (night ? 156 : time === '午后' ? 302 : 255) +
              'px,' +
              (night ? 54 : time === '午后' ? 38 : 73) +
              'px)',
          }}
        >
          <path d="M-11 27 -7 40H7L11 27" fill="none" stroke="#642d45" />
          <path d="M-8 38H8L6 46H-6Z" fill="#763645" />
          <path fill="#ed4f37" d="M-10 30Q-35 4-26-16Q-20-32 0-32Q20-32 26-16Q35 4 10 30Z" />
          <path fill="#fff0bd" d="M-6 30Q-28-31 0-32Q28-31 6 30Z" />
          <path fill="#ffae36" d="M-2 30Q-10-32 0-32Q10-32 2 30Z" />
        </g>
      </svg>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span role="status" style={{ fontWeight: 550 }}>
          {scene.caption}
        </span>
        <Button
          className="window-bookmark"
          variant="secondary"
          aria-pressed={liked}
          onClick={() => setSaved(liked ? saved.filter((name) => name !== time) : [...saved, time])}
        >
          <Bookmark aria-hidden size={15} fill={liked ? 'currentColor' : 'none'} />
          {liked ? '取消收藏' : '收藏'}
        </Button>
      </div>
    </Card>
  )
}
