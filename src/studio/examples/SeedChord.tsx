import { useState } from 'react'
import { Sprout, Plus, RotateCcw } from 'lucide-react'
import { Button, Card, ChordChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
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

const nodes = ['橡园', '槐里', '松溪', '柳巷', '竹苑'].map((label, i) => ({
  label,
  id: 'abcde'[i],
  color: ['#258c72', '#a1a137', '#d77b4a', '#537cc7', '#2898ae'][i],
}))
const kinds = ['香草', '蔬果', '花卉']
const base = [
  [15, 8, 23, 9, 14, 17, 7, 11, 24, 6],
  [6, 19, 15, 17, 8, 23, 16, 18, 9, 25],
  [12, 11, 7, 26, 19, 6, 17, 21, 23, 14],
]
export default function SeedChord() {
  const [name, set] = useState(kinds[0]),
    [index, pick] = useState(0),
    [exchanges, update] = useState(base)
  const group = kinds.indexOf(name)
  const values = exchanges[group]
  const links = values.map((value, i) => ({
    source: nodes[i % 5].id,
    target: nodes[(i + (i < 5 ? 1 : 3)) % 5].id,
    value,
  }))
  const site = nodes[index]
  const out = values[index] + values[index + 5]
  const incoming = links.filter((l) => l.target === site.id).reduce((s, l) => s + l.value, 0)
  const change = (next: number[]) => update(exchanges.map((row, i) => (group === i ? next : row)))
  return (
    <Card style={grid}>
      <div style={row}>
        <Sprout size={19} color="#1d815d" />
        <strong style={{ marginRight: 'auto' }}>种子交换站</strong>
        <Segmented value={name} options={kinds} onChange={set} aria-label="种子品种" />
      </div>
      <ChordChart
        aria-label="各社区种子分享流向"
        selected={index}
        onSelect={pick}
        nodes={nodes}
        links={links}
        ringWidth={10}
        startAngle={-22}
        legend={false}
        gradient={false}
        height={264}
        unit=" 包"
      />
      <div style={{ ...panel, background: 'linear-gradient(110deg,#eff8ec,#e4f5ef)' }}>
        <strong style={{ ...row, color: '#235b46' }}>
          <svg width="38" viewBox="0 0 38 43" aria-hidden>
            <path d="M3 1H35V42H3Z" fill="#49805a" />
            <path d="M3 6H35V37H3Z" fill="#ffefc6" />
            <path d="M19 33V14" stroke="#578350" strokeWidth="2" />
            <path d="M19 26Q5 27 7 14Q18 13 19 26M19 21Q18 9 31 10Q31 21 19 21" fill="#519569" />
            <circle cx="28" cy="29" r="4" fill="#e89152" />
          </svg>
          {site.label}社区
        </strong>
        <div style={{ ...row, gap: 24 }}>
          {[
            ['借出', out],
            ['收到', incoming],
          ].map(([text, value]) => (
            <div key={text}>
              <div style={{ fontSize: 12, color: '#3a6654' }}>{text}</div>
              <Statistic
                value={+value}
                suffix="包"
                duration={420}
                valueStyle={{ fontSize: 22, color: '#1c5440' }}
              />
            </div>
          ))}
        </div>
      </div>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>
          借给{nodes[(index + 1) % 5].label} · {values[index]} 包
        </strong>
        <Button
          variant="secondary"
          aria-label="重置当前品种"
          disabled={values === base[group]}
          onClick={() => change(base[group])}
        >
          <RotateCcw size={15} />
        </Button>
        <Button onClick={() => change(values.map((v, i) => (i === index ? v + 5 : v)))}>
          <Plus size={15} />
          再借 5 包
        </Button>
      </div>
      <span style={quiet}>选择一个社区，登记一笔模拟借出。三个品种分别记账。</span>
    </Card>
  )
}
