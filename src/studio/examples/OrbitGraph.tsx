import { useState } from 'react'
import { Satellite, RadioTower } from 'lucide-react'
import { Button, Card, GraphChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'a', label: '地面站', color: '#2866dd' },
  { id: 'b', label: '曙光', color: '#8761d6' },
  { id: 'c', label: '天琴', color: '#9a6be3' },
  { id: 'd', label: '星云', color: '#1e999d' },
  { id: 'e', label: '远帆', color: '#228f8c' },
  { id: 'f', label: '月桥', color: '#db7c43' },
  { id: 'g', label: '霜环', color: '#c87f35' },
]
const channels = ['ab', 'ac', 'ad', 'ae', 'af', 'ag', 'bc', 'cd', 'ef', 'fg', 'gb']
const rates = [38, 22, 14, 31, 23, 19, 6, 13, 21, 16, 14]
export default function OrbitGraph() {
  const [mode, set] = useState('辐射')
  const [backup, switchLinks] = useState(true)
  const [selected, pick] = useState(0)
  const active = nodes[selected]
  const links = channels
    .slice(0, backup ? channels.length : 6)
    .map(([source, target], i) => ({ source, target, value: rates[i] }))
  const connected = links.filter(({ source, target }) => source === active.id || target === active.id)
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.orbital-beacon{animation:orbit-beacon 12s linear infinite;transform-origin:62px 38px}}@keyframes orbit-beacon{to{transform:rotate(360deg)}}'
        }
      </style>
      <div
        style={{
          ...row,
          background: 'linear-gradient(130deg,#171e4b,#344b85)',
          padding: '15px 18px',
          borderRadius: 14,
          color: '#fff',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ ...grid, gap: 6 }}>
          <strong style={row}>
            <Satellite size={18} />
            深空中继
          </strong>
          <span style={{ fontSize: 13, color: '#d0e2ff' }}>
            {nodes.length} 个站点 · {links.length} 条链路
          </span>
        </div>
        <svg width="128" viewBox="0 0 124 76" aria-hidden style={{ maxWidth: '100%' }}>
          <g fill="#e8eeff">
            {Array.from({ length: 20 }, (_, i) => (
              <circle key={i} cx={2 + ((i * 17) % 118)} cy={2 + ((i * 37) % 72)} r={i % 3 === 0 ? 1 : 0.7} />
            ))}
          </g>
          <ellipse
            cx="62"
            cy="38"
            rx="58"
            ry="18"
            transform="rotate(-18 62 38)"
            fill="none"
            stroke="#8da9ef"
          />
          <circle cx="62" cy="38" r="19" fill="#7996fb" />
          <path d="M51 23Q73 20 77 49Q86 34 74 23Q63 14 51 23" fill="#bbd5ff" />
          <path d="M13 61Q68 60 112 24" stroke="#f6c26d" strokeWidth="3" strokeLinecap="round" fill="none" />
          <g className="orbital-beacon">
            <circle cx="62" cy="8" r="7" fill="#ffebaa" opacity=".19" />
            <circle cx="62" cy="8" r="3.5" fill="#ffebaa" />
          </g>
        </svg>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Segmented aria-label="轨道布局" options={['辐射', '环形']} value={mode} onChange={set} />
        <Button variant="secondary" aria-pressed={backup} onClick={() => switchLinks(!backup)}>
          <RadioTower size={15} />
          {backup ? '关闭' : '开启'}备用链路
        </Button>
      </div>
      <GraphChart
        aria-label="通信链路"
        nodes={nodes}
        links={links}
        layout={mode === '辐射' ? 'radial' : 'circle'}
        selected={selected}
        onSelect={pick}
        height={276}
        unit=" MB/s"
      />
      <div
        style={{
          ...row,
          background: 'var(--yuani-canvas)',
          padding: 14,
          borderRadius: 12,
          justifyContent: 'space-between',
        }}
      >
        <strong>
          {active.label} · {connected.length} 条链路
        </strong>
        <Statistic
          value={connected.reduce((sum, p) => sum + p.value, 0)}
          suffix="MB/s"
          duration={360}
          valueStyle={{ fontSize: 21 }}
        />
      </div>
      <span style={quiet}>拖动站点重新排布，选择节点查看链路的总传输速率。切换布局会恢复自动排列。</span>
    </Card>
  )
}
