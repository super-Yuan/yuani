import { useEffect, useState } from 'react'
import { Monitor, Clock, Trees, Moon, Mountain } from 'lucide-react'
import { Card, Dropdown } from '../../lib/Primitives.tsx'

const stack = {
  display: 'grid',
  gap: 16,
  minWidth: 0,
  gridTemplateColumns: 'minmax(0,1fr)',
}
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
} as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const backgrounds = {
  山间晴空: ['#a3d5f6', '#b4dddb', '#619ebb', '#40688d', '#133e58'],
  林间晨雾: ['#c6e6dc', '#c3d7ac', '#6d9c88', '#35736a', '#193f46'],
  深蓝月夜: ['#202449', '#474577', '#463778', '#272958', '#101c36'],
}
function ClockFace() {
  const [now, tick] = useState<Date>()
  useEffect(() => {
    tick(new Date())
    const timer = window.setInterval(() => tick(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const digits = (n: number) => String(n).padStart(2, '0')
  return (
    <span
      className="desk-clock"
      style={{
        position: 'relative',
        display: 'grid',
        gap: 2,
        fontVariantNumeric: 'tabular-nums',
        textAlign: 'center',
        color: 'white',
        textShadow: '0 2px 9px #0b2544aa',
      }}
    >
      <strong style={{ fontSize: 42, fontWeight: 520, letterSpacing: 1 }}>
        {now ? digits(now.getHours()) + ':' + digits(now.getMinutes()) : '--:--'}
      </strong>
      <span style={{ fontSize: 13 }}>
        {now
          ? now.toLocaleDateString(document.documentElement.lang || 'zh-CN', {
              month: 'long',
              day: 'numeric',
              weekday: 'short',
            })
          : '本地时间'}
      </span>
    </span>
  )
}
export default function DeskMenu() {
  const [theme, change] = useState<keyof typeof backgrounds>('山间晴空')
  const [visible, show] = useState(true)
  const [sky, light, back, mid, front] = backgrounds[theme]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
   .desk-wall svg *{transition:fill .7s ease,opacity .5s,transform .78s var(--yuani-ease-out)}
   .desk-clock{animation:tick-show .45s var(--yuani-ease-out)}
   @keyframes tick-show{from{opacity:0;scale:.92;translate:0 7px}}
  }`}</style>
      <div style={row}>
        <Monitor size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>专注桌面</strong>
        <span style={muted} role="status">
          {theme}
        </span>
      </div>
      <Dropdown
        mode="context"
        openOnClick
        aria-label="桌面背景"
        activeValue={theme}
        className="desk-wall"
        style={{
          position: 'relative',
          borderRadius: 14,
          overflow: 'hidden',
          display: 'grid',
          placeItems: 'center',
          height: 238,
        }}
        items={[
          {
            value: '山间晴空',
            label: '山间晴空',
            icon: <Mountain size={17} />,
          },
          { value: '林间晨雾', label: '林间晨雾', icon: <Trees size={17} /> },
          { value: '深蓝月夜', label: '深蓝月夜', icon: <Moon size={17} /> },
          {
            value: 'toggle',
            label: visible ? '隐藏时钟' : '显示时钟',
            divider: true,
            icon: <Clock size={17} />,
          },
        ]}
        onSelect={(value) =>
          value === 'toggle' ? show(!visible) : change(value as keyof typeof backgrounds)
        }
      >
        <svg
          aria-hidden
          viewBox="0 0 416 238"
          preserveAspectRatio="xMidYMid slice"
          width="100%"
          height="100%"
          style={{ position: 'absolute', inset: 0 }}
        >
          <rect width={416} height={238} fill={sky} />
          <path d="M0 138Q77 154 151 100T303 86T416 96V238H0Z" fill={light} />
          <g opacity={theme === '深蓝月夜' ? 0.8 : 0} fill="white">
            {Array.from({ length: 52 }, (_, i) => (
              <circle key={i} cx={(i * 33) % 416} cy={(i * i * 43) % 132} r={0.6 + (i % 3) * 0.4} />
            ))}
          </g>
          <circle
            cx={315}
            cy={71}
            r={26}
            fill="#ffefbc"
            style={{
              transform:
                theme === '林间晨雾'
                  ? 'translate(-8px,40px)'
                  : theme === '山间晴空'
                    ? 'translate(4px,-8px)'
                    : 'none',
            }}
          />
          <path d="M0 110L78 63L98 87L123 74L201 143L259 121L321 93L416 119V238H0Z" fill={back} />
          <path d="M0 91L62 121L145 117L197 162L281 189L367 149L416 144V238H0Z" fill={mid} />
          <path d="M0 180L77 145L193 190L284 158L416 116V238H0Z" fill={front} />
          {Array.from({ length: 31 }, (_, i) => (
            <path
              key={i}
              d="M-15 0L-8-19H-13L-5-31H-8L0-57L8-31H5L13-19H8L15 0Z"
              fill={front}
              transform={
                'translate(' +
                i * 14 +
                ' ' +
                (160 + 31 * Math.sin(i / 7)) +
                ') scale(' +
                (((i * i) % 13) / 17 + 0.44) +
                ')'
              }
            />
          ))}
        </svg>
        <span
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(120deg,#0c26451f,#0c264530)',
          }}
        />
        {visible && <ClockFace />}
      </Dropdown>
      <span style={muted}>点击或长按桌面更换壁纸。打开菜单后，用方向键浏览，按回车确认。</span>
    </Card>
  )
}
