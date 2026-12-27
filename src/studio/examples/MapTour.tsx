import { useState, useRef } from 'react'
import { Mountain, Bookmark, Route } from 'lucide-react'
import { Card, Button, Badge, Segmented, Tour } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const routes = [
  {
    name: '沿湖小径',
    km: '2.4',
    time: 45,
    gain: 32,
    d: 'M61 123Q103 82 162 94Q192 103 230 116Q298 134 348 58',
  },
  {
    name: '松岭环线',
    km: '5.6',
    time: 108,
    gain: 184,
    d: 'M61 123C81 115 89 102 80 80S112 46 143 55S213 90 250 62S298 16 348 58C357 89 294 133 230 116S144 61 61 123',
  },
]
export default function MapTour() {
  const [open, show] = useState(false),
    [route, pick] = useState(routes[0].name)
  const [saved, save] = useState<string[]>([])
  const map = useRef<HTMLDivElement>(null),
    selector = useRef<HTMLDivElement>(null),
    bookmark = useRef<HTMLButtonElement>(null)
  const path = routes.find((item) => item.name === route)!
  const active = saved.includes(route)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .ridge-route{animation:ridge-trace .95s var(--yuani-ease-out)}
 .ridge-label{animation:ridge-label .36s var(--yuani-ease-out)}
 @keyframes ridge-trace{from{stroke-dasharray:0 1}to{stroke-dasharray:1 1}}
 @keyframes ridge-label{from{opacity:0;translate:0 4px}}
 }`}</style>
      <div style={row}>
        <Mountain aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>松岭徒步</strong>
        <Button variant="secondary" onClick={() => show(true)}>
          开始导览
        </Button>
      </div>
      <div ref={map}>
        <svg
          viewBox="0 0 420 174"
          width="100%"
          role="img"
          aria-label={route + '路线图'}
          style={{ display: 'block', borderRadius: 12, background: '#e6edd6' }}
        >
          <path d="M0 0H274Q205 76 148 63T58 92T0 72" fill="#c5ddc0" />
          <path d="M0 0H199Q161 45 109 38T36 62T0 53M420 174H248Q257 156 304 149T420 71" fill="#a3cdb4" />
          <g fill="none" stroke="#649d82" opacity=".34" strokeWidth="1.4">
            {[0, 15, 30, 45].map((n) => (
              <path
                key={n}
                transform={'translate(0,-' + n + ')'}
                d="M-12 85Q26 101 59 73T145 48T247 -6M401 186Q323 191 331 158T445 78"
              />
            ))}
          </g>
          <path
            d="M98 174Q145 157 138 137Q129 91 177 115C223 132 230 139 262 134T313 115C343 98 355 127 313 145Q270 157 241 154T179 174Z"
            fill="#94ceee"
            stroke="#fafdf7"
            strokeWidth="3"
          />
          <g stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <path d="M162 134H184M194 142H207M257 143H279" />
          </g>
          <path
            d="M0 132L36 139L68 121L125 181M287 -10Q310 24 345 44T430 42M368 52Q397 91 420 95"
            fill="none"
            stroke="#fffcf0"
            strokeWidth="9"
          />
          {[
            [122, 23],
            [139, 32],
            [49, 46],
            [38, 58],
            [269, 80],
            [258, 87],
            [376, 116],
            [363, 130],
            [349, 121],
            [194, 22],
          ].map(([x, y]) => (
            <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
              <path d="M0 0L-7 14H7ZM0 5L-9 20H9Z" fill="#337863" />
              <path d="M0 16V24" stroke="#205c50" strokeWidth="3" />
            </g>
          ))}
          <path stroke="white" strokeWidth="8" strokeLinecap="round" d={path.d} fill="none" />
          <path
            key={route}
            className="ridge-route"
            stroke="var(--yuani-primary)"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            pathLength="1"
            d={path.d}
          />
          <circle cx="61" cy="123" r="7" fill="var(--yuani-primary)" stroke="#fff" strokeWidth="3" />
          <path
            d="M348 58C344 51 335 45 335 36A13 13 0 1 1 361 36C361 45 352 51 348 58Z"
            stroke="#fff"
            strokeWidth="2"
            fill="#e15538"
          />
          <circle cx="348" cy="36" r="4" fill="#fff" />
        </svg>
      </div>
      <div ref={selector}>
        <Segmented
          block
          aria-label="徒步路线"
          value={route}
          options={routes.map((r) => r.name)}
          onChange={pick}
        />
      </div>
      <div style={row}>
        <div style={{ display: 'grid', gap: 6, marginRight: 'auto' }} className="ridge-label" key={route}>
          <div style={row}>
            <Route size={16} aria-hidden color="var(--yuani-primary)" />
            <strong>{path.km} 公里</strong>
            <Badge tone="info">{path.time} 分钟</Badge>
          </div>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>累计爬升 {path.gain} 米</span>
        </div>
        <Button
          ref={bookmark}
          variant={active ? 'secondary' : 'primary'}
          aria-pressed={active}
          onClick={() => save(active ? saved.filter((s) => s !== route) : [...saved, route])}
        >
          <Bookmark size={15} aria-hidden fill={active ? 'currentColor' : 'none'} />
          {active ? '已收藏' : '收藏路线'}
        </Button>
      </div>
      <Tour
        open={open}
        onOpenChange={show}
        steps={[
          {
            target: map,
            title: '从蓝点出发',
            description: '蓝点是湖畔入口，红色图钉标出了松岭观景台。沿蓝色路线就能到达。',
          },
          {
            target: selector,
            title: '比较两条路线',
            description: '沿湖小径适合散步，松岭环线会经过林间山脊。切换后可查看里程、耗时和爬升。',
          },
          {
            target: bookmark,
            title: '留住想走的路线',
            description: '两条路线可分别收藏。再次点击就能取消，收藏只在当前示例中保留。',
            placement: 'top',
          },
        ]}
      />
    </Card>
  )
}
