import { useState } from 'react'
import { Fish } from 'lucide-react'
import { Card, PieChart, Segmented, Switch } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const zones = ['北礁', '海沟', '浅湾']
const survey = [
  [48, 32, 16, 24],
  [12, 21, 37, 10],
  [11, 34, 18, 27],
]
const labels = ['枝状', '块状', '盘状', '叶状']
const colors = ['#ed7965', '#2d9ab2', '#4e70c8', '#26a387']

function Coral({ color, index }: { color: string; index: number }) {
  return (
    <svg width="76" viewBox="0 0 88 60" aria-hidden style={{ maxWidth: '29%' }}>
      <path d="M4 55Q18 43 34 49T84 54V59H4" fill="#96c2c2" />
      <g key={index} className="coral-form" stroke={color} fill={color} strokeLinecap="round">
        {index === 0 && (
          <path
            d="M35 52V22L23 10M35 35H19V26M35 44L59 32V9M59 32L72 25V18M59 23L48 16V11"
            fill="none"
            strokeWidth="7"
          />
        )}
        {index === 1 && <path d="M9 50Q6 33 22 30Q26 11 42 11Q63 6 65 26Q84 30 76 52Z" />}
        {index === 2 && (
          <path d="M39 52V42H24Q16 42 13 35H39V24H29Q23 24 20 16H77Q74 24 65 24H49V42H79Q70 48 61 48H49V52Z" />
        )}
        {index === 3 && (
          <path d="M43 53Q11 46 10 13Q32 18 36 31Q33 11 51 3Q61 19 48 34Q58 18 81 23Q70 49 43 53" />
        )}
      </g>
      <circle cx="8" cy="12" r="3" fill="#aedfde" />
      <circle cx="77" cy="7" r="4" fill="#bde9eb" />
    </svg>
  )
}
export default function ReefPie() {
  const [place, choose] = useState(zones[0])
  const [ring, circle] = useState(true)
  const [index, select] = useState(0)
  const data = survey[zones.indexOf(place)].map((value, i) => ({ label: labels[i], value, color: colors[i] }))
  const count = data.reduce((a, d) => a + d.value, 0)
  return (
    <Card style={grid}>
      <style>{`@media(prefers-reduced-motion:no-preference){.coral-form{transform-origin:50% 90%;animation:reef-emerge .46s var(--yuani-ease-out)}@keyframes reef-emerge{from{opacity:.2;transform:scale(.82) rotate(-8deg)}}}`}</style>
      <div style={row}>
        <Fish aria-hidden size={20} color="#087d89" />
        <strong style={{ marginRight: 'auto' }}>珊瑚普查</strong>
        <Segmented options={zones} aria-label="调查海域" value={place} onChange={choose} />
      </div>
      <PieChart
        aria-label="珊瑚分布"
        data={data}
        unit=" 株"
        innerRadius={ring ? 0.62 : 0}
        centerLabel={place + '样本'}
        onSelect={select}
      />
      <div style={{ ...row, gap: 12, padding: 12, borderRadius: 12, background: '#eef8f8' }}>
        <Coral index={index} color={colors[index]} />
        <div style={{ ...grid, gap: 4, flex: '1 1 124px' }} role="status">
          <strong>
            {labels[index]}珊瑚 · {data[index].value} 株
          </strong>
          <small style={muted}>
            占{place}全量样本 {((data[index].value / count) * 100).toFixed(1)}%
          </small>
        </div>
        <label style={{ ...row, fontSize: 13 }}>
          环形
          <Switch checked={ring} onChange={(e) => circle(e.currentTarget.checked)} />
        </label>
      </div>
      <span style={muted}>点选扇区查看形态。图例可筛选类别，图中占比按可见样本计算。</span>
    </Card>
  )
}
