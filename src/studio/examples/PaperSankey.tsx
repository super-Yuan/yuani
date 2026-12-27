import { useState } from 'react'
import { Recycle, Leaf } from 'lucide-react'
import { Card, SankeyChart, Segmented, Slider, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const nodes = [
  { id: 'a', label: '书刊', color: '#58745f' },
  { id: 'b', label: '纸箱', color: '#b27848' },
  { id: 'c', label: '纸浆', color: '#288e79' },
  { id: 'd', label: '印刷纸', color: '#2f72a8' },
  { id: 'e', label: '包装纸', color: '#a39041' },
  { id: 'f', label: '损耗', color: '#8c92a1' },
]
export default function PaperSankey() {
  const [batch, set] = useState('书刊为主')
  const [yieldRate, change] = useState(86)
  const [selected, pick] = useState(3)
  const books = batch === '书刊为主' ? 700 : 300
  const print = (books * yieldRate) / 100,
    pack = 10 * yieldRate - print
  const values = [books, 1000 - books, print + pack, print, pack, 1000 - 10 * yieldRate]
  const links = ['ac', 'bc', 'cd', 'ce', 'cf'].map(([source, target], i) => ({
    source,
    target,
    value: values[i < 2 ? i : i + 1],
  }))
  return (
    <Card style={grid}>
      <div style={row}>
        <Recycle size={20} color="#2a8862" />
        <strong style={{ marginRight: 'auto' }}>再生工坊</strong>
        <Segmented aria-label="原料构成" options={['书刊为主', '纸箱为主']} value={batch} onChange={set} />
      </div>
      <div
        style={{
          ...row,
          background: 'var(--yuani-canvas)',
          padding: 16,
          borderRadius: 12,
          justifyContent: 'space-between',
        }}
      >
        <Statistic
          title="再生成品"
          value={print + pack}
          suffix="kg"
          valueStyle={{ fontSize: 23 }}
          duration={350}
        />
        <Statistic
          title="制纸损耗"
          value={values[5]}
          suffix="kg"
          valueStyle={{ fontSize: 23 }}
          duration={350}
        />
      </div>
      <SankeyChart
        aria-label="一吨回收纸的流向"
        nodes={nodes}
        links={links}
        unit=" kg"
        selected={selected}
        onSelect={pick}
        height={228}
        nodeWidth={18}
        gradient={false}
      />
      <div style={row}>
        <Leaf size={16} color="#278065" />
        <strong style={{ marginRight: 'auto' }}>成品回收率</strong>
        {yieldRate}%
      </div>
      <Slider aria-label="成品回收率" value={yieldRate} min={60} max={98} onChange={change} />
      <div style={quiet}>
        {nodes[selected].label}共 {values[selected]} kg，占原料总量的 {values[selected] / 10}
        %。按原料比例分配两类成品，损耗计入总量。
      </div>
    </Card>
  )
}
