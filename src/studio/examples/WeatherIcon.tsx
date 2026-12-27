import { useState } from 'react'
import { CloudSunRain } from 'lucide-react'
import { Card, Icon, Segmented, Typography, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const scenes = [
  { name: '晴朗', glyph: 'sun', sky: '#ffe2a0', ink: '#914514', temp: 26, note: '适合骑行，记得带水。' },
  {
    name: '多云',
    glyph: 'cloud-sun',
    sky: '#cce5ff',
    ink: '#27599d',
    temp: 22,
    note: '云层较厚，适合在湖边散步。',
  },
  {
    name: '小雨',
    glyph: 'cloud-rain',
    sky: '#c4e4e3',
    ink: '#20595d',
    temp: 17,
    note: '路面湿滑，出门记得带伞。',
  },
] as const
export default function WeatherIcon() {
  const [weather, change] = useState('晴朗'),
    [night, toggle] = useState(false)
  const item = scenes.find((s) => s.name === weather)!
  const ink = night ? '#f3edce' : item.ink
  return (
    <Card style={stack}>
      <div style={row}>
        <CloudSunRain size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>湖畔天气</strong>
        <label style={row}>
          <Switch checked={night} onChange={(e) => toggle(e.currentTarget.checked)} />
          夜间
        </label>
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .weather-tile{transition:background-color .48s var(--yuani-ease-out),color .35s}
 .weather-tile .yuani-icon{animation:weather-rise .5s var(--yuani-ease-out)}
 @keyframes weather-rise{from{opacity:0;transform:translateY(14px) rotate(-18deg) scale(.8)}}}`}</style>
      <div
        className="weather-tile"
        style={{
          borderRadius: 14,
          backgroundColor: night ? '#24375a' : item.sky,
          color: ink,
          position: 'relative',
          overflow: 'hidden',
          padding: '20px 22px',
        }}
      >
        <svg
          aria-hidden
          viewBox="0 0 360 115"
          preserveAspectRatio="none"
          width="100%"
          height="115"
          style={{ position: 'absolute', bottom: 0, left: 0 }}
        >
          <path
            fill="currentColor"
            opacity=".16"
            d="M0 76 63 61 108 71 164 51 201 68 252 22 300 52 360 16V115H0Z"
          />
          <path fill="currentColor" opacity=".2" d="M0 90 Q76 68 144 86T320 70L360 52V115H0Z" />
          <path d="M0 96H360M40 101h50m-12 6h52m135-7h70" fill="none" stroke="currentColor" opacity=".42" />
        </svg>
        <div
          style={{
            ...row,
            justifyContent: 'space-between',
            position: 'relative',
            minHeight: 116,
            paddingBottom: 34,
          }}
        >
          <div role="status">
            <strong>
              {night ? '夜间' : '白天'} · {weather}
            </strong>
            <div style={{ fontSize: 40, fontWeight: 600 }}>{item.temp - (night ? 6 : 0)}°</div>
          </div>
          <Icon
            name={night && weather === '晴朗' ? 'moon' : night && weather === '多云' ? 'cloud' : item.glyph}
            key={weather + night}
            size={64}
            strokeWidth={1.5}
          />
        </div>
      </div>
      <Segmented
        block
        options={scenes.map((s) => s.name)}
        aria-label="模拟天气"
        value={weather}
        onChange={change}
      />
      <Typography tone="muted">
        {night && weather !== '小雨' ? '入夜降温，带一件薄外套。' : item.note}
      </Typography>
    </Card>
  )
}
