import { useId, useState } from 'react'
import { Building2, MapPin, UsersRound } from 'lucide-react'
import { Card, Select } from '../../lib/Primitives.tsx'

const cities = [
  {
    name: '上海',
    venues: [
      { name: '江畔剧场', seats: 120, facility: '阶梯座席 · 双屏投影' },
      { name: '梧桐书房', seats: 32, facility: '围坐沙发 · 移动白板' },
    ],
  },
  {
    name: '杭州',
    venues: [
      { name: '湖上展厅', seats: 80, facility: '开放展墙 · 全景幕布' },
      { name: '云谷工坊', seats: 24, facility: '分组长桌 · 手作工具' },
    ],
  },
  {
    name: '成都',
    venues: [
      { name: '竹影小院', seats: 40, facility: '露天庭院 · 便携音响' },
      { name: '南门礼堂', seats: 160, facility: '舞台灯光 · 直播设备' },
    ],
  },
]

export default function RegionPair() {
  const id = useId()
  const [city, setCity] = useState(cities[0])
  const [index, setIndex] = useState(0)
  const venue = city.venues[index]

  return (
    <Card style={{ width: '100%', display: 'grid', gap: 20 }}>
      <style>{`
        .venue-pass { border-radius: var(--yuani-radius-md); padding: 16px; display: grid; gap: 8px;
          background: repeating-radial-gradient(circle at 105% 100%, transparent 0 8px,
            color-mix(in srgb, var(--yuani-primary) 12%, transparent) 9px 10px, transparent 11px 14px)
            right bottom / 30% 100% no-repeat var(--yuani-primary-soft); }
        @media (prefers-reduced-motion: no-preference) {
          .venue-pass { animation: change-venue var(--yuani-duration-slow) var(--yuani-ease-out); }
          @keyframes change-venue { from { opacity: .55; translate: 0 5px; background-size: 20% 100%; } }
        }
      `}</style>
      <strong style={{ fontSize: 16 }}>设计沙龙选址</strong>
      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
        }}
      >
        <div className="yuani-field">
          <label htmlFor={id}>城市</label>
          <Select
            id={id}
            aria-label="城市"
            leading={<MapPin size={16} aria-hidden />}
            value={city.name}
            onChange={(e) => {
              setCity(cities[e.target.selectedIndex])
              setIndex(0)
            }}
          >
            {cities.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </div>
        <div className="yuani-field">
          <label htmlFor={id + '-venue'}>活动场地</label>
          <Select
            id={id + '-venue'}
            aria-label="活动场地"
            leading={<Building2 size={16} aria-hidden />}
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
          >
            {city.venues.map(({ name }, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div role="status">
        <div key={venue.name} className="venue-pass">
          <strong style={{ color: 'var(--yuani-primary)', fontSize: 16 }}>
            {city.name} · {venue.name}
          </strong>
          <span style={{ fontSize: 13 }}>{venue.facility}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UsersRound size={16} aria-hidden />
            最多容纳 {venue.seats} 人
          </span>
        </div>
      </div>
    </Card>
  )
}
