import { useState } from 'react'
import { BookOpen, Plus, Minus } from 'lucide-react'
import { Card, Segmented, Button, BulletChart } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const weeks = ['上周', '本周']
const titles = ['极地来信', '石头的旅行', '城市植物志', '潮汐笔记']
export default function ReadingTargets() {
  const [week, move] = useState('本周'),
    [index, pick] = useState(1)
  const [pages, record] = useState([
    [45, 50, 27, 64],
    [55, 25, 44, 32],
  ])
  const w = weeks.indexOf(week)
  const data = titles.map((label, i) => ({
    label,
    value: pages[w][i],
    target: [60, 45, 40, 55][i],
    color: ['#2369b2', '#8962cd', '#048678', '#c26339'][i],
  }))
  const { label, value, target } = data[index]
  function add(step: number) {
    record(
      pages.map((row, j) =>
        w === j ? row.map((v, i) => (index === i ? Math.max(0, Math.min(90, v + step)) : v)) : row,
      ),
    )
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <BookOpen color="#3460ad" size={19} />
        <strong style={{ marginRight: 'auto' }}>每周阅读计划</strong>
        <Segmented options={weeks} value={week} onChange={move} aria-label="阅读周次" />
      </div>
      <BulletChart
        aria-label="书目阅读量和目标"
        height={294}
        unit=" 页"
        max={90}
        data={data}
        selected={index}
        onSelect={pick}
      />
      <div style={panel}>
        <div style={{ display: 'grid', gap: 5 }}>
          <strong>《{label}》</strong>
          <span style={quiet}>
            {value} / {target} 页 · {value >= target ? '已达标' : '还差 ' + (target - value) + ' 页'}
          </span>
        </div>
        <div style={row}>
          <Button aria-label="减少五页" disabled={!value} onClick={() => add(-5)} variant="secondary">
            <Minus size={14} />5 页
          </Button>
          <Button aria-label="增加五页" disabled={value >= 90} onClick={() => add(5)}>
            <Plus size={14} />5 页
          </Button>
        </div>
      </div>
      <span style={quiet}>深色短线是每本书的周目标。选中书目可补记或修正进度。</span>
    </Card>
  )
}
