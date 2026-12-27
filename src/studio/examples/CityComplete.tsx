import { useState, useId } from 'react'
import { MapPin, Map, Plus, Check, Compass } from 'lucide-react'
import { Badge, Button, Input, Card } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const cities = [
  {
    value: '杭州',
    description: 'hangzhou · hz',
    route: '湖畔散步',
    distance: '4.2 km',
    sky: '#c1e9fa',
    ink: '#18878a',
  },
  {
    value: '苏州',
    description: 'suzhou · sz',
    route: '沿河看桥',
    distance: '2.8 km',
    sky: '#ffebc0',
    ink: '#a46341',
  },
  {
    value: '厦门',
    description: 'xiamen · xm',
    route: '环岛骑行',
    distance: '8.6 km',
    sky: '#d8dbff',
    ink: '#5259c2',
  },
  {
    value: '成都',
    description: 'chengdu · cd',
    route: '树下喝茶',
    distance: '3.4 km',
    sky: '#dbf0c0',
    ink: '#3c8553',
  },
]
export default function CityComplete() {
  const id = useId()
  const [text, input] = useState('')
  const [current, choose] = useState(cities[0].value)
  const [plans, save] = useState<string[]>([])
  const place = cities.find((item) => item.value === current)!
  const saved = plans.includes(current)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
   .city-complete-place{animation:city-complete-in var(--yuani-duration-slow) var(--yuani-ease-out)}
   .city-complete-route{stroke-dasharray:100;animation:city-route-in .65s var(--yuani-ease-out)}
   @keyframes city-complete-in{from{opacity:.25;translate:0 4px}}
   @keyframes city-route-in{from{stroke-dashoffset:100}}
 }
 `}</style>
      <div style={row}>
        <Compass size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>周末漫游</strong>
        <Badge tone="primary" role="status">
          已加入 {plans.length} 城
        </Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>查找城市</label>
        <Input
          mode="autocomplete"
          id={id}
          value={text}
          onChange={input}
          placeholder="输入中文、拼音或首字母"
          options={cities.map(({ value, description }) => ({
            value,
            description,
            icon: <MapPin size={16} aria-hidden />,
          }))}
          onSelect={(v) => {
            choose(v)
            input('')
          }}
          emptyText="未收录该城市，试试 hz 或 xm"
        />
      </div>
      <div
        key={current}
        className="city-complete-place"
        style={{ ...row, background: 'var(--yuani-canvas)', borderRadius: 12, padding: 14, gap: 14 }}
      >
        <svg viewBox="0 0 110 78" width="100" height="71" aria-hidden style={{ borderRadius: 9 }}>
          <rect width="110" height="78" fill={place.sky} />
          <path fill="#fffce9" d="M-3 5 29 0 44 22 30 55 4 56Zm50-12 54 3 17 35-45 21-6-27Z" />
          <path fill={place.ink} opacity=".3" d="M0 62 32 51 82 66 114 41 110 78H0Z" />
          <path
            fill="none"
            d="M0 20 41 30 58 14 110 28M19 0 7 78m62-78L51 50l47 28M0 63l110-26"
            stroke="white"
            strokeWidth="4"
          />
          <path
            className="city-complete-route"
            fill="none"
            stroke={place.ink}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            d="M18 66 32 47 47 51 61 30 86 34"
          />
          <circle cx="18" cy="66" r="5" fill="#fff" stroke={place.ink} strokeWidth="3" />
          <path fill={place.ink} d="M86 34Q65 11 86 8Q107 11 86 34" />
          <circle fill="white" cx="86" cy="18" r="4" />
        </svg>
        <div role="status" style={{ ...stack, gap: 5 }}>
          <strong style={{ fontSize: 16 }}>{current}</strong>
          <div style={{ ...row, ...muted, gap: 6 }}>
            <Map size={15} aria-hidden />
            {place.route} · {place.distance}
          </div>
        </div>
      </div>
      <Button
        variant={saved ? 'secondary' : 'primary'}
        aria-pressed={saved}
        onClick={() => save(saved ? plans.filter((v) => v !== current) : [...plans, current])}
      >
        {saved ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
        {saved ? '移出行程' : '加入行程'}
      </Button>
    </Card>
  )
}
