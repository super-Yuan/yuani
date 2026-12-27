import { useEffect, useState } from 'react'
import { Bird, Play, Pause } from 'lucide-react'
import { Button, Card, FlyLineChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

// 无需底图，仅用站点坐标绘制路线。
const points = [
  { id: 'a', label: '南溪', lon: 103, lat: 24.1 },
  { id: 'b', label: '静湖', lon: 107.1, lat: 25.4 },
  { id: 'c', label: '雁滩', lon: 108, lat: 27.9 },
  { id: 'd', label: '林湾', lon: 112.6, lat: 28.2 },
  { id: 'e', label: '北泽', lon: 114.7, lat: 31 },
]
const seasons = ['春季北迁', '秋季南迁']
export default function BirdFlights() {
  const [season, change] = useState(seasons[0])
  const [selected, pick] = useState(0)
  const [playing, play] = useState(false)
  const north = season === seasons[0]
  const path = north ? points : [...points].reverse()
  const routes = path.slice(1).map((p, i) => ({
    source: path[i].id,
    target: p.id,
    value: (north ? [130, 125, 96, 84] : [182, 143, 117, 102])[i],
    color: north ? '#087972' : '#be5b24',
  }))
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (selected + 1 === routes.length) play(false)
      else pick(selected + 1)
    }, 2100)
    return () => clearTimeout(timer)
  }, [playing, selected, routes.length])
  return (
    <Card style={grid}>
      <div style={row}>
        <Bird color="#208470" size={20} />
        <strong style={{ marginRight: 'auto' }}>候鸟迁飞</strong>
        <Segmented
          aria-label="迁飞季节"
          value={season}
          options={seasons}
          onChange={(v) => {
            change(v)
            pick(0)
            play(false)
          }}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div>
          <span style={quiet}>
            第 {selected + 1} 段 · {path[selected].label} → {path[selected + 1].label}
          </span>
          <Statistic
            value={routes[selected].value}
            suffix=" 只"
            valueStyle={{ fontSize: 23, color: routes[selected].color }}
            duration={350}
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            if (!playing && selected === routes.length - 1) pick(0)
            play(!playing)
          }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? '暂停回放' : '逐段回放'}
        </Button>
      </div>
      <FlyLineChart
        aria-label={season + '迁徙路线'}
        unit=" 只"
        points={points}
        routes={routes}
        height={246}
        duration={2100}
        selected={selected}
        curvature={0.32}
        onSelect={(i) => {
          play(false)
          pick(i)
        }}
      />
      <div style={{ ...row, gap: 5 }} aria-hidden>
        {routes.map((r, i) => (
          <span
            key={r.source}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 6,
              background: r.color,
              opacity: selected === i ? 1 : 0.18,
              transition: 'opacity var(--yuani-duration-base)',
            }}
          />
        ))}
      </div>
      <span style={quiet}>
        模拟观测 · {path[selected + 1].label}记录了 {routes[selected].value}{' '}
        只停歇候鸟。切换季节对比往返路线，也可直接点选任一段。
      </span>
    </Card>
  )
}
