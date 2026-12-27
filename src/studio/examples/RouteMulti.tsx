import { useState } from 'react'
import { Camera, Coffee, Landmark, Trees, BookOpen, MapPin, Route, Bookmark } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const places = [
  { value: '老街', title: '雨巷', x: 72, y: 44, Icon: Camera },
  { value: '咖啡', title: '河畔咖啡', x: 146, y: 89, Icon: Coffee },
  { value: '建筑', title: '红砖美术馆', x: 236, y: 56, Icon: Landmark },
  { value: '公园', title: '鹭湾公园', x: 305, y: 110, Icon: Trees },
  { value: '阅读', title: '城市书房', x: 360, y: 44, Icon: BookOpen },
]
const options = places.map(({ value, title, Icon }) => ({
  value,
  description: title,
  icon: <Icon size={17} aria-hidden />,
}))

export default function RouteMulti() {
  const [tags, pick] = useState(['老街', '咖啡'])
  const [saved, save] = useState(false)
  const stops = places.filter((p) => tags.includes(p.value))
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .route-multi-path{stroke-dasharray:100;animation:route-multi-trace .68s var(--yuani-ease-out)}
    .route-multi-stop{transform-origin:center;transform-box:fill-box;animation:route-multi-pin .35s cubic-bezier(.3,.9,.4,1.22)}
    @keyframes route-multi-trace{from{stroke-dashoffset:100}}
    @keyframes route-multi-pin{from{scale:.6;opacity:.1}}
   }
  `}</style>
      <div style={row}>
        <Route size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>半日漫游</strong>
        <Badge role="status" tone={saved ? 'success' : 'primary'}>
          {saved ? '已保存' : tags.length + ' / 3 项'}
        </Badge>
      </div>
      <div className="yuani-field">
        兴趣标签
        <Select
          mode="multiple"
          aria-label="兴趣标签"
          options={options}
          value={tags}
          maxCount={3}
          placeholder="最多选择 3 项"
          onChange={(v) => {
            pick(v)
            save(false)
          }}
        />
      </div>
      <div style={{ ...stack, gap: 10 }}>
        <svg width="100%" viewBox="0 0 415 150" aria-hidden style={{ borderRadius: 12 }}>
          <rect width="415" height="150" fill="#f3eede" />
          <path
            fill="#cde8cd"
            d="M0 85L82 65 102 150H0ZM255 150L267 85 319 73 360 150ZM264 0L415 0 415 31 319 61Z"
          />
          <path
            fill="none"
            d="M-10 45L102 13 183 42 213 2M143 -10L95 182M232 -10L210 150M0 86L101 58 248 100 415 59M273 -10L370 150M400 -10L350 76 415 125"
            stroke="white"
            strokeWidth="10"
          />
          <path
            fill="none"
            d="M-12 134C130 136 136 169 188 60S258 165 430 99"
            stroke="#abdff8"
            strokeWidth="17"
          />
          {stops.length > 0 && (
            <path
              className="route-multi-path"
              key={tags.join()}
              fill="none"
              pathLength="100"
              stroke="var(--yuani-primary)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              d={'M22 97' + stops.map((p) => 'L' + p.x + ' ' + p.y).join('')}
            />
          )}
          <circle cx="22" cy="97" r="6" fill="var(--yuani-primary)" stroke="white" strokeWidth="3" />
          {places.map(({ x, y, value }) => (
            <g key={value} transform={'translate(' + x + ' ' + y + ')'}>
              {tags.includes(value) ? (
                <g className="route-multi-stop">
                  <MapPin x={-14} y={-26} size={28} color="var(--yuani-primary)" fill="white" />
                </g>
              ) : (
                <circle r={6} fill="#8f99aa" stroke="white" strokeWidth="3" />
              )}
            </g>
          ))}
        </svg>
        <span role="status" style={muted}>
          {stops.length
            ? '地铁口 → ' + stops.map((p) => p.title).join(' → ')
            : '选几个兴趣，看看路线怎么走。'}
        </span>
      </div>
      <Button variant={saved ? 'secondary' : 'primary'} disabled={!tags.length} onClick={() => save(!saved)}>
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden />
        {saved ? '取消保存' : '保存路线'}
      </Button>
    </Card>
  )
}
