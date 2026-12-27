import { useState } from 'react'
import { TrainFront, Clock3 } from 'lucide-react'
import { Card, SankeyChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'a', label: '剧场', color: '#7e62d7' },
  { id: 'b', label: '会展', color: '#3566c7' },
  { id: 'c', label: '东街', color: '#297eaa' },
  { id: 'd', label: '北站', color: '#c5761b' },
  { id: 'e', label: '南站', color: '#db595a' },
  { id: 'f', label: '新城', color: '#20898c' },
  { id: 'g', label: '云桥', color: '#348966' },
  { id: 'h', label: '海港', color: '#2971a4' },
]
const routes = {
  末班车: [190, 140, 120, 210, 230, 100, 80, 250],
  加班车: [85, 30, 145, 65, 54, 61, 128, 82],
}
export default function NightSankey() {
  const [shift, set] = useState('末班车')
  const [station, select] = useState(3)
  const counts = routes[shift as keyof typeof routes]
  const links = ['ad', 'bd', 'be', 'ce', 'df', 'dg', 'eg', 'eh'].map(([source, target], i) => ({
    source,
    target,
    value: counts[i],
  }))
  const id = nodes[station].id
  const incoming = links.filter((link) => link.target === id)
  const outgoing = links.filter((link) => link.source === id)
  const details = outgoing.length ? outgoing : incoming
  const total = details.reduce((s, d) => s + d.value, 0)
  return (
    <Card style={grid}>
      <div style={row}>
        <TrainFront size={18} color="#6552c3" />
        <strong style={{ marginRight: 'auto' }}>海滨夜线</strong>
        <Segmented aria-label="列车班次" options={Object.keys(routes)} value={shift} onChange={set} />
      </div>
      <div
        style={{
          ...row,
          background: '#182653',
          borderRadius: 12,
          color: 'white',
          padding: '16px 18px',
          justifyContent: 'space-between',
        }}
      >
        <div style={row}>
          <Clock3 size={16} color="#a2e9f9" />
          <b>{shift === '末班车' ? '23:30' : '00:15'}</b> · {nodes[station].label}
        </div>
        <Statistic value={total} suffix="人" valueStyle={{ color: '#a2e9f9', fontSize: 25 }} duration={400} />
      </div>
      <SankeyChart
        aria-label="夜班车换乘流向"
        nodes={nodes}
        links={links}
        selected={station}
        onSelect={select}
        unit=" 人"
        nodeWidth={11}
        nodeGap={22}
      />
      <div style={{ ...grid, gap: 9 }}>
        <strong>
          {nodes[station].label} · {outgoing.length ? '前往车站' : '乘客来源'}
        </strong>
        {details.map((link) => {
          const place = nodes.find((p) => p.id === (outgoing.length ? link.target : link.source))!
          return (
            <div key={place.id} style={{ ...row, ...quiet }}>
              <span>{place.label}</span>
              <span style={{ background: 'var(--yuani-canvas)', height: 7, borderRadius: 6, flex: 1 }}>
                <span
                  className="night-portion"
                  style={{
                    display: 'block',
                    width: (link.value / total) * 100 + '%',
                    height: '100%',
                    borderRadius: 6,
                    background: place.color,
                  }}
                />
              </span>
              <span>
                {link.value} 人 · {Math.round((link.value / total) * 100)}%
              </span>
            </div>
          )
        })}
      </div>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.night-portion{transition:width .45s var(--yuani-ease-out)}}'
        }
      </style>
    </Card>
  )
}
