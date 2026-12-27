import { useState, useEffect } from 'react'
import { Waves, Play, Pause } from 'lucide-react'
import { Button, Card, Segmented, StreamChart } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 14,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const hours = Array.from({ length: 13 }, (_, i) => String(i + 6).padStart(2, '0') + '时')
const signals = [
  [
    [8, 11, 16, 22, 16, 11, 8, 7, 9, 14, 21, 29, 24],
    [5, 4, 3, 7, 9, 13, 19, 17, 13, 12, 6, 5, 6],
    [13, 19, 16, 10, 6, 4, 1, 0, 3, 4, 7, 10, 15],
  ],
  [
    [17, 21, 24, 25, 20, 14, 11, 10, 12, 14, 17, 22, 16],
    [8, 6, 5, 4, 7, 11, 18, 25, 21, 13, 8, 6, 8],
    [2, 4, 6, 3, 5, 7, 11, 8, 7, 6, 5, 3, 2],
  ],
]
export default function SoundStream() {
  const [place, choose] = useState('浅滩'),
    [index, pick] = useState(3),
    [playing, play] = useState(false)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => pick((n) => (n + 1) % hours.length), 1550)
    return () => clearInterval(timer)
  }, [playing])
  const series = ['浪声', '风声', '鸟鸣'].map((name, i) => ({
    name,
    color: ['#2d75c4', '#0e9e9c', '#df8b46'][i],
    values: signals[place === '浅滩' ? 0 : 1][i],
  }))
  const present = series.map((s) => s.values[index])
  const loud = present.indexOf(Math.max(...present))
  return (
    <Card style={grid}>
      <div style={row}>
        <Waves size={19} color="#2379bc" />
        <strong style={{ marginRight: 'auto' }}>海岸声景</strong>
        <Segmented aria-label="录音点" options={['浅滩', '礁石']} value={place} onChange={choose} />
      </div>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.sound22-stem{transition:transform .55s var(--yuani-ease-out)}}'
        }
      </style>
      <div style={{ ...panel, background: 'linear-gradient(128deg,#153e5e,#116571)', color: 'white' }}>
        <div style={{ ...grid, gap: 5 }}>
          <span style={{ ...quiet, color: '#b4e6ea' }}>
            {place} · {hours[index]}
          </span>
          <strong style={{ fontSize: 17 }}>{series[loud].name}最突出</strong>
        </div>
        <svg width="175" viewBox="0 0 175 54" aria-hidden style={{ maxWidth: '100%' }}>
          {Array.from({ length: 35 }, (_, i) => {
            const h = 4 + present[i % 3] * Math.abs(Math.cos(i * 2 + index * 0.33))
            return (
              <path
                key={i}
                className="sound22-stem"
                d={'M' + (3 + i * 5) + ' 26v2'}
                stroke={['#84caee', '#77e6d7', '#ffcc91'][i % 3]}
                strokeWidth="3"
                style={{ transformOrigin: 'center', transform: 'scaleY(' + h * 0.78 + ')' }}
              />
            )
          })}
        </svg>
      </div>
      <StreamChart
        aria-label="不同时刻的声音强度"
        unit=" 分"
        labels={hours}
        series={series}
        selected={index}
        onSelect={(i) => {
          pick(i)
          play(false)
        }}
        height={218}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ ...quiet, flex: '1 1 156px' }}>模拟强度分值 · 点选时刻暂停回放，图例可过滤声源。</span>
        <Button onClick={() => play(!playing)}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? '暂停回放' : '时间回放'}
        </Button>
      </div>
    </Card>
  )
}
