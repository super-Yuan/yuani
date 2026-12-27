import { useState, useEffect } from 'react'
import { AudioLines, SkipBack, SkipForward } from 'lucide-react'
import { Card, Button, Icon, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const tracks = [
  ['沉入深海', '鲸歌', '#27325a', '#7fd8ed'],
  ['晨风穿林', '白噪声', '#125947', '#a8e696'],
  ['落日之后', '篝火', '#712e33', '#ffba72'],
]
export default function MixerGroup() {
  const [index, select] = useState(0),
    [playing, toggle] = useState(false),
    [tick, advance] = useState(0)
  const [name, detail, bg, fg] = tracks[index]
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => advance((n) => (n + 1) % 60), 1000)
    return () => clearInterval(id)
  }, [playing])
  function move(offset: number) {
    select((index + offset + tracks.length) % tracks.length)
    advance(0)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <AudioLines color="var(--yuani-primary)" size={18} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>声景控制台</strong>
        <Typography tone="muted" variant="caption">
          静音演示
        </Typography>
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .sound-demo{transition:color .4s,background-color .45s}
 .sound-demo[data-play=true] rect{animation:sound-rise .68s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
 @keyframes sound-rise{from{scale:1 .25}to{scale:1 1.1}}
 }`}</style>
      <div
        className="sound-demo"
        data-play={playing}
        style={{ ...stack, backgroundColor: bg, color: fg, borderRadius: 12, padding: 20 }}
      >
        <strong role="status" style={{ fontSize: 20, color: 'white' }}>
          {name}
        </strong>
        <svg aria-hidden viewBox="0 0 320 80" width="100%" height="84">
          {Array.from({ length: 40 }, (_, i) => {
            const h = 8 + Math.abs(Math.cos(i + index) * Math.sin(i / 5 + index)) * 56
            return (
              <rect
                key={i}
                width="4"
                height={h}
                rx="2"
                fill="currentColor"
                x={i * 8 + 2}
                y={40 - h / 2}
                style={{
                  animationDelay: -(i % 11) * 0.13 + 's',
                  animationDuration: 0.55 + (i % 5) * 0.08 + 's',
                }}
              />
            )
          })}
        </svg>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <span>
            {detail} · {playing ? '模拟播放中' : '已暂停'}
          </span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>00:{String(tick).padStart(2, '0')}</span>
        </div>
      </div>
      <Button mode="group" block aria-label="声景播放">
        <Button variant="secondary" aria-label="上一首" onClick={() => move(-1)}>
          <Icon name={SkipBack} size={16} />
        </Button>
        <Button onClick={() => toggle(!playing)} style={{ whiteSpace: 'nowrap', gap: 5, paddingInline: 7 }}>
          <Icon name={playing ? 'pause' : 'play'} size={15} />
          {playing ? '暂停' : '播放'}
        </Button>
        <Button variant="secondary" aria-label="下一首" onClick={() => move(1)}>
          <Icon name={SkipForward} size={16} />
        </Button>
      </Button>
    </Card>
  )
}
