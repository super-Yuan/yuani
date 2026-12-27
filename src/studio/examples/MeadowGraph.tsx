import { useState } from 'react'
import { Sprout, ArrowRight } from 'lucide-react'
import { Card, GraphChart, Segmented, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'a', label: '野草', color: '#248c64' },
  { id: 'b', label: '草籽', color: '#5f9834' },
  { id: 'c', label: '田鼠', color: '#cb8225' },
  { id: 'd', label: '红隼', color: '#7257b5' },
  { id: 'e', label: '云雀', color: '#2c82c3' },
  { id: 'f', label: '蝗虫', color: '#cc6144' },
]
const routes = {
  夏季: ['af', 'bc', 'be', 'cd', 'fe', 'ed', 'ac'],
  秋季: ['af', 'bc', 'be', 'cd', 'fe', 'ed', 'fc'],
}
const counts = { 夏季: [8, 5, 3, 3, 5, 2, 6], 秋季: [3, 9, 6, 7, 2, 4, 2] }
export default function MeadowGraph() {
  const [season, set] = useState('夏季')
  const [species, pick] = useState(2)
  const key = season as keyof typeof routes
  const active = nodes[species]
  const links = routes[key].map(([source, target], i) => ({ source, target, value: counts[key][i] }))
  const paths = links.filter(({ source, target }) => source === active.id || target === active.id)
  return (
    <Card style={grid}>
      <div style={row}>
        <Sprout size={19} color="#24825f" />
        <strong style={{ marginRight: 'auto' }}>草甸观察</strong>
        <Segmented aria-label="观察季节" options={Object.keys(routes)} value={season} onChange={set} />
      </div>
      <GraphChart
        aria-label="食物来源与捕食者"
        unit=" 次"
        height={270}
        nodes={nodes}
        links={links}
        layout="circle"
        directed
        selected={species}
        onSelect={pick}
      />
      <div style={{ ...grid, gap: 10, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <strong>{active.label} · 取食记录</strong>
        {paths.map(({ source, target, value }) => {
          const a = nodes.findIndex((n) => n.id === source),
            b = nodes.findIndex((n) => n.id === target)
          const next = a === species ? b : a
          return (
            <div style={{ ...row, justifyContent: 'space-between' }} key={source + target}>
              <Button variant="secondary" aria-label={'查看' + nodes[next].label} onClick={() => pick(next)}>
                {nodes[a].label}
                <ArrowRight size={14} />
                {nodes[b].label}
              </Button>
              <span style={quiet}>{value} 次</span>
            </div>
          )
        })}
      </div>
      <span style={quiet}>
        箭头由食物指向取食者。点击记录可沿食物链追踪相邻物种，线条越粗表示观察次数越多。
      </span>
    </Card>
  )
}
