import { useState } from 'react'
import { Palette, MoonStar, Sunrise, Sunset, Frame, MoreHorizontal } from 'lucide-react'
import { Card, Dropdown, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const colors = {
  落日橙: ['#f5ae73', '#ffd997', '#ef6d42', '#f5b963', '#cf6358', '#5b445f', '#273452'],
  夜幕蓝: ['#253765', '#293f74', '#fff0bb', '#628ac9', '#425999', '#242f68', '#111f43'],
  晨露绿: ['#abdfca', '#ecdfae', '#fff2ae', '#a4c996', '#4f9891', '#2f6d67', '#153d47'],
}
export default function ArtMenu() {
  const [theme, setTheme] = useState<keyof typeof colors>('落日橙')
  const [frame, setFrame] = useState(false)
  const [sky, haze, sun, river, far, mid, near] = colors[theme]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
   .valley-poster,.valley-poster .poster-border{transition:padding .46s var(--yuani-ease-out),box-shadow .4s var(--yuani-ease-out)}
   .valley-poster svg *{transition:fill .65s var(--yuani-ease-out),opacity .52s var(--yuani-ease-out),transform .7s cubic-bezier(.15,.8,.22,1.08)}
   .valley-poster:hover .valley-sun{translate:0 -3px}
   .valley-sun{transition:translate .46s var(--yuani-ease-out),fill .65s var(--yuani-ease-out),transform .7s var(--yuani-ease-out)!important}
  }`}</style>
      <div style={row}>
        <Palette size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>山谷海报</strong>
        <Badge tone="primary" role="status">
          {theme} · {frame ? '已装裱' : '无框'}
        </Badge>
      </div>
      <Dropdown
        mode="context"
        className="valley-poster"
        style={{
          position: 'relative',
          background: '#fff6e3',
          padding: frame ? 16 : 0,
          borderRadius: 12,
          overflow: 'hidden',
        }}
        openOnClick
        aria-label="山谷海报"
        activeValue={theme}
        items={[
          { value: '落日橙', label: '落日橙', icon: <Sunset size={17} /> },
          { value: '夜幕蓝', label: '夜幕蓝', icon: <MoonStar size={17} /> },
          { value: '晨露绿', label: '晨露绿', icon: <Sunrise size={17} /> },
          {
            value: 'frame',
            label: frame ? '取下画框' : '加上画框',
            icon: <Frame size={17} />,
            divider: true,
          },
        ]}
        onSelect={(value) => (value === 'frame' ? setFrame(!frame) : setTheme(value as keyof typeof colors))}
      >
        <svg aria-hidden width="100%" viewBox="0 0 400 260" style={{ display: 'block' }}>
          <rect width={400} height={260} fill={sky} />
          <path d="M0 101Q170 56 400 74V260H0Z" fill={haze} />
          <circle
            className="valley-sun"
            cx={168}
            cy={97}
            r={47}
            fill={sun}
            style={{
              transform:
                theme === '夜幕蓝'
                  ? 'translate(21px,-29px)'
                  : theme === '晨露绿'
                    ? 'translate(-18px,-21px)'
                    : 'none',
            }}
          />
          <g opacity={theme === '夜幕蓝' ? 1 : 0} fill="#fff7cb">
            {Array.from({ length: 41 }, (_, i) => (
              <circle key={i} cx={(i * 37) % 400} cy={(i * i * 17) % 98} r={0.6 + (i % 3) * 0.4} />
            ))}
          </g>
          <path d="M0 117L73 62L194 150L263 90L295 102L380 32L400 58V260H0Z" fill={far} />
          <path d="M0 61L177 159L214 169L313 105L400 94V260H0Z" fill={mid} />
          <path d="M185 160Q70 173 199 190Q313 209 12 245L0 260H347Q370 201 210 185T185 160" fill={river} />
          <path d="M0 149L117 195L0 247M400 138L277 185L400 233" fill={near} />
          <g fill={near}>
            {Array.from({ length: 37 }, (_, i) => {
              const n = i % 19
              return (
                <path
                  key={i}
                  d="M-12 0L-6-11H-10L-3-26H-6L0-46L6-26H3L10-11H6L12 0Z"
                  transform={
                    'translate(' +
                    (i < 19 ? n * 6 : 400 - n * 6) +
                    ' ' +
                    (137 + n * 3.2) +
                    ') scale(' +
                    (1.4 - n / 16 + ((i * 3) % 7) * 0.075) +
                    ')'
                  }
                />
              )
            })}
          </g>
          <path d="M0 211L111 260H0ZM400 197L247 260H400Z" fill={near} />
          <path
            d="M149 221H212M139 229H167M206 212H260M155 238H247M249 226H288"
            stroke="#fff0c1"
            strokeOpacity=".58"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
        <span
          className="poster-border"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            borderRadius: 'inherit',
            boxShadow: frame ? 'inset 0 0 0 7px #6b4736,inset 0 0 0 8px #b18a66' : 'inset 0 0 0 0 #6b4736',
          }}
        />
        <span
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            display: 'grid',
            placeItems: 'center',
            height: 30,
            width: 34,
            borderRadius: 8,
            background: '#152348a8',
            color: 'white',
          }}
        >
          <MoreHorizontal size={17} aria-hidden />
        </span>
      </Dropdown>
      <span style={muted}>右键、点击或长按海报，试试切换色调和画框。键盘可用 Shift + F10。</span>
    </Card>
  )
}
