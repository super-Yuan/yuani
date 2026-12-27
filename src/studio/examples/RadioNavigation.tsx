import { useState } from 'react'
import { Bike, Coffee, Disc3, Heart, Moon, SkipForward } from 'lucide-react'
import { Badge, Button, Card, NavigationMenu } from '../../lib/Primitives.tsx'

const channels = [
  {
    label: '夜读',
    icon: <Moon />,
    colors: ['#6350c9', '#283c75', '#b4bbff'],
    tracks: [
      ['星河入梦', '林澄 · 03:48'],
      ['雨停之前', '云间 · 04:10'],
    ],
  },
  {
    label: '通勤',
    icon: <Bike />,
    colors: ['#228396', '#195379', '#96edd8'],
    tracks: [
      ['下一站海边', '青屿乐队 · 04:21'],
      ['凌晨航班', '陆川 · 03:08'],
    ],
  },
  {
    label: '午后',
    icon: <Coffee />,
    colors: ['#c96751', '#82355d', '#ffcea0'],
    tracks: [
      ['橘子汽水', '千夏 · 03:25'],
      ['咖啡馆的窗', '南街 · 04:16'],
    ],
  },
]

export default function RadioNavigation() {
  const [channel, select] = useState('夜读')
  const [index, switchTrack] = useState(0)
  const [saved, collect] = useState<string[]>([])
  const { tracks, colors } = channels.find((c) => c.label === channel)!
  const [title, info] = tracks[index]
  const liked = saved.includes(title)
  const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, minWidth: 0 }}>
      <style>{`
    .channel-disc{display:grid;place-items:center;position:absolute;width:78px;height:78px;inset:6px 0 6px auto;border-radius:50%;background:repeating-radial-gradient(circle,#28293b 0 1px,#151624 2px 4px)}
    @media(prefers-reduced-motion:no-preference){
      .channel-record{animation:channel-fade .34s var(--yuani-ease-out)}
      .channel-disc{animation:channel-spin .55s var(--yuani-ease-out)}
      .channel-like[aria-pressed=true] svg{animation:channel-star .36s var(--yuani-ease-out)}
      @keyframes channel-fade{from{opacity:.2;translate:0 5px}}
      @keyframes channel-spin{from{rotate:-45deg;translate:-24px}}
      @keyframes channel-star{42%{scale:1.25;rotate:-10deg}}
    }
  `}</style>
      <div style={row}>
        <Disc3 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>随身唱片架</strong>
        <Badge tone="primary" role="status">
          收藏 {saved.length} 首
        </Badge>
      </div>
      <NavigationMenu
        aria-label="音乐频道"
        items={channels.map(({ label, icon }) => ({ label, icon, value: label }))}
        value={channel}
        onChange={(key) => {
          select(key)
          switchTrack(0)
        }}
      />
      <div
        key={title}
        className="channel-record"
        style={{ ...row, gap: 16, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}
      >
        <div aria-hidden style={{ position: 'relative', width: 118, height: 90, flex: 'none' }}>
          <span className="channel-disc">
            <span
              style={{
                borderRadius: '50%',
                height: 29,
                width: 29,
                background: colors[2],
                border: '1px solid #151624',
              }}
            />
          </span>
          <svg
            width="90"
            height="90"
            viewBox="0 0 90 90"
            style={{
              position: 'relative',
              display: 'block',
              borderRadius: 8,
              boxShadow: '0 4px 12px #11284e27',
            }}
          >
            <rect width="90" height="90" fill={colors[0]} />
            <circle cx={index === 0 ? 57 : 32} cy={index === 0 ? 32 : 27} r="16" fill={colors[2]} />
            <path d="M0 64 Q26 34 52 50 T90 48 V90 H0Z" fill={colors[1]} />
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d="M-5 59 Q23 34 51 53 T99 45"
                transform={'translate(0 ' + i * 5 + ')'}
                fill="none"
                stroke={colors[2]}
                strokeWidth=".8"
                opacity=".55"
              />
            ))}
          </svg>
        </div>
        <div aria-live="polite" style={{ display: 'grid', gap: 7 }}>
          <strong style={{ fontSize: 16 }}>{title}</strong>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{info}</span>
        </div>
      </div>
      <div style={row}>
        <Button
          variant="secondary"
          className="channel-like"
          aria-pressed={liked}
          onClick={() => collect(liked ? saved.filter((t) => t !== title) : [...saved, title])}
          style={{ flex: '1 0 auto' }}
        >
          <Heart
            size={16}
            aria-hidden
            color={liked ? 'var(--yuani-danger-text)' : undefined}
            fill={liked ? 'var(--yuani-danger)' : 'none'}
          />
          {liked ? '已收藏' : '收藏'}
        </Button>
        <Button style={{ flex: '1 0 auto' }} onClick={() => switchTrack((index + 1) % tracks.length)}>
          下一首
          <SkipForward size={15} aria-hidden />
        </Button>
      </div>
    </Card>
  )
}
