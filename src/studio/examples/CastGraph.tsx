import { useState } from 'react'
import { Drama, Users } from 'lucide-react'
import { Card, GraphChart, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'a', label: '时雨', group: '导演' },
  { id: 'b', label: '安雅', group: '演员' },
  { id: 'c', label: '云宁', group: '演员' },
  { id: 'd', label: '江逸', group: '演员' },
  { id: 'e', label: '木南', group: '舞美' },
  { id: 'f', label: '可晴', group: '舞美' },
]
const plays = {
  春潮: [6, 5, 6, 3, 3, 4, 2, 3, 1],
  灯塔: [3, 8, 5, 5, 6, 3, 6, 2, 5],
}
export default function CastGraph() {
  const [play, set] = useState('春潮')
  const [person, pick] = useState(0)
  const cast = nodes[person]
  const counts = plays[play as keyof typeof plays]
  const links = ['ab', 'ac', 'ad', 'ae', 'af', 'bc', 'cd', 'ef', 'bf'].map(([source, target], i) => ({
    source,
    target,
    value: counts[i],
  }))
  const partners = links
    .filter(({ source, target }) => source === cast.id || target === cast.id)
    .map((link) => ({
      ...link,
      name: nodes.find((p) => p.id === (link.source === cast.id ? link.target : link.source))!.label,
    }))
    .sort((a, b) => b.value - a.value)
  return (
    <Card style={grid}>
      <div style={row}>
        <Drama size={20} color="#7351bb" />
        <strong style={{ marginRight: 'auto' }}>剧团排练簿</strong>
        <Segmented aria-label="选择剧目" options={Object.keys(plays)} value={play} onChange={set} />
      </div>
      <GraphChart
        aria-label="剧组合作场次"
        height={262}
        nodes={nodes}
        links={links}
        selected={person}
        onSelect={pick}
        radius={16}
        unit=" 场"
        layout="circle"
        draggable={false}
      />
      <div style={{ ...grid, background: 'var(--yuani-canvas)', padding: 16, gap: 12, borderRadius: 12 }}>
        <div style={row}>
          <Users size={16} />
          <strong>
            {cast.label} · {cast.group}
          </strong>
          <span style={{ marginLeft: 'auto', ...quiet }}>合作前 3 位</span>
        </div>
        {partners.slice(0, 3).map((p) => (
          <div style={{ ...row, ...quiet }} key={p.name}>
            {p.name}
            <span style={{ flex: 1, background: 'var(--yuani-border)', borderRadius: 4, height: 7 }}>
              <span
                className="cast-joint"
                style={{
                  display: 'block',
                  height: '100%',
                  borderRadius: 4,
                  background: '#8465d7',
                  width: (p.value / 8) * 100 + '%',
                }}
              />
            </span>
            {p.value} 场
          </div>
        ))}
      </div>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.cast-joint{transition:width .48s var(--yuani-ease-out)}}'
        }
      </style>
      <span style={quiet}>点图例筛选工种，选择成员查看在该剧全部排练中的合作记录。</span>
    </Card>
  )
}
