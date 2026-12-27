import { useState } from 'react'
import { Layers, Bird, Sun, Waves, Mountain } from 'lucide-react'
import { Card, List, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const layers = [
  {
    name: '飞鸟',
    color: '#283952',
    icon: Bird,
    shape: (
      <path
        d="M205 54q16 -4 32 10q4 -15 28 -23l-25 34zM299 22q11 0 25 9q10 -13 25 -12l-25 21zM254 86q11 -4 19 6q7 -12 17 -10l-16 20z"
        fill="#24365a"
      />
    ),
  },
  {
    name: '海浪',
    color: '#236392',
    icon: Waves,
    shape: (
      <>
        <path d="M0 121Q75 80 177 118T400 110V180H0Z" fill="#25769e" />
        <path d="M0 140Q75 100 177 138T400 129V180H0Z" fill="#164974" />
        {Array.from({ length: 4 }, (_, i) => (
          <path
            key={i}
            d="M0 127Q75 87 177 125T400 116"
            transform={'translate(0 ' + i * 8 + ')'}
            fill="none"
            stroke="#dfefeb"
            strokeWidth={1}
          />
        ))}
      </>
    ),
  },
  {
    name: '山峦',
    color: '#27665c',
    icon: Mountain,
    shape: (
      <>
        <path d="M0 88L60 59L145 100L214 47L269 93L373 53L400 65V180H0Z" fill="#559588" />
        <path d="M0 45L100 103L157 85L261 128L400 74V180H0Z" fill="#265c54" />
      </>
    ),
  },
  { name: '夕阳', color: '#cc5529', icon: Sun, shape: <circle cx={256} cy={79} r={63} fill="#fd773c" /> },
]
export default function PosterSort() {
  const [art, reorder] = useState(layers)
  const [locked, lock] = useState(false)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 @keyframes layer-drop{from{opacity:.55;translate:0 4px}}
 .poster-scene{animation:layer-drop .35s var(--yuani-ease-out) backwards}
 }`}</style>
      <div style={row}>
        <Layers size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>海湾海报</strong>
        <label style={{ ...row, ...muted }}>
          锁定图层
          <Switch checked={locked} onChange={(e) => lock(e.currentTarget.checked)} />
        </label>
      </div>
      <svg
        width="100%"
        viewBox="0 0 400 160"
        role="img"
        aria-label={'图层从前到后为' + art.map((item) => item.name).join('、')}
        style={{ display: 'block', borderRadius: 12 }}
      >
        <rect width="400" height="160" fill="#ffe2b7" />
        <path
          stroke="#fffbef"
          strokeWidth="5"
          strokeLinecap="round"
          d="M20 29H101M58 19H74M114 37H162M345 70H398"
        />
        <g key={art.map((item) => item.name).join(',')}>
          {[...art].reverse().map((item, i) => (
            <g key={item.name} className="poster-scene" style={{ animationDelay: 30 * i + 'ms' }}>
              {item.shape}
            </g>
          ))}
        </g>
      </svg>
      <List
        mode="sortable"
        aria-label="海报图层"
        items={art}
        rowKey={(item) => item.name}
        onChange={reorder}
        disabled={locked}
        renderItem={({ name, icon: Icon, color }, i) => (
          <div style={row}>
            <Icon size={17} color={color} aria-hidden />
            <strong style={{ marginRight: 'auto' }}>{name}</strong>
            <span style={muted}>{i === 0 ? '最前' : i === art.length - 1 ? '最后' : ''}</span>
          </div>
        )}
      />
      <small style={muted}>{locked ? '图层顺序已锁定。' : '把夕阳移到山峦上方，看看前后遮挡。'}</small>
    </Card>
  )
}
