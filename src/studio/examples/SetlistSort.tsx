import { useState } from 'react'
import { ListMusic, RotateCcw, Disc3 } from 'lucide-react'
import { Card, List, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const tracks = [
  { name: '潮汐', length: '03:48', bg: '#173756', sun: '#ffd5a7', sea: '#376fad' },
  { name: '夜航', length: '04:12', bg: '#3e285f', sun: '#facbdf', sea: '#7858b4' },
  { name: '琥珀', length: '02:56', bg: '#703a28', sun: '#ffedbc', sea: '#c76547' },
  { name: '风铃', length: '03:34', bg: '#114a43', sun: '#ffe596', sea: '#338373' },
]
export default function SetlistSort() {
  const [songs, arrange] = useState(tracks)
  const first = songs[0]
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .setlist-stage{transition:background-color .4s var(--yuani-ease-out)}
 .setlist-needle{animation:setlist-turn .65s var(--yuani-ease-out)}
 .setlist-wave{animation:setlist-pulse .5s var(--yuani-ease-out) backwards;transform-origin:center;transform-box:fill-box}
 @keyframes setlist-turn{from{opacity:.4;transform:rotate(-40deg) scale(.88)}}
 @keyframes setlist-pulse{from{opacity:0;transform:scaleY(.2)}}
 }`}</style>
      <div style={row}>
        <ListMusic size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>海边音乐会</strong>
        <span style={muted}>4 首 · 14:30</span>
      </div>
      <div
        className="setlist-stage"
        style={{
          ...row,
          backgroundColor: first.bg,
          color: 'white',
          padding: 16,
          borderRadius: 12,
          gap: 16,
          flexWrap: 'nowrap',
        }}
      >
        <svg
          className="setlist-needle"
          aria-hidden
          key={first.name}
          width={72}
          height={72}
          viewBox="0 0 80 80"
          style={{ flexShrink: 0 }}
        >
          <circle cx={40} cy={40} r={40} fill="#101726" />
          {[25, 28, 32, 35, 38].map((r) => (
            <circle key={r} cx={40} cy={40} r={r} fill="none" stroke={first.sea} strokeWidth={0.7} />
          ))}
          <circle cx={40} cy={40} r={21} fill={first.sun} />
          <circle cx={40} cy={40} r={3.5} fill="#101726" />
          <path
            d="M9 26L25 31M14 17L28 27M51 52L65 64"
            stroke="white"
            strokeWidth={3}
            opacity=".24"
            strokeLinecap="round"
          />
        </svg>
        <div style={{ ...stack, gap: 7, flex: 1 }}>
          <span style={{ fontSize: 12, color: first.sun }}>开场曲目</span>
          <strong style={{ fontSize: 20 }} aria-live="polite">
            {first.name}
          </strong>
          <svg
            aria-hidden
            viewBox="0 0 250 24"
            width="100%"
            height={26}
            preserveAspectRatio="none"
            key={first.name}
          >
            {Array.from({ length: 50 }, (_, i) => {
              const n = 2 + Math.abs(Math.sin(i * 0.38) * Math.cos(i * 2.7 + tracks.indexOf(first))) * 10
              return (
                <rect
                  key={i}
                  className="setlist-wave"
                  style={{ animationDelay: i * 7 + 'ms' }}
                  x={i * 5}
                  width={3}
                  rx={1.5}
                  y={12 - n}
                  height={n * 2}
                  fill={i % 4 === 0 ? first.sun : 'white'}
                />
              )
            })}
          </svg>
        </div>
      </div>
      <List
        mode="sortable"
        aria-label="演出曲序"
        items={songs}
        rowKey={(s) => s.name}
        onChange={arrange}
        renderItem={(song, i) => (
          <div style={{ ...row, gap: 8 }}>
            <span style={{ ...muted, fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>0{i + 1}</span>
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                height: 31,
                width: 31,
                borderRadius: 7,
                background: song.bg,
                color: song.sun,
              }}
            >
              <Disc3 size={18} aria-hidden />
            </span>
            <strong style={{ marginRight: 'auto' }}>{song.name}</strong>
            <small style={{ ...muted, fontVariantNumeric: 'tabular-nums' }}>{song.length}</small>
          </div>
        )}
      />
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>拖动右侧手柄调整曲序</span>
        <Button variant="secondary" onClick={() => arrange(tracks)}>
          <RotateCcw size={15} aria-hidden />
          恢复曲序
        </Button>
      </div>
    </Card>
  )
}
