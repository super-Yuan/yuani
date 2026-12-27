import { useState } from 'react'
import { LibraryBig, ArrowDownWideNarrow, ListRestart } from 'lucide-react'
import { BarChart, Card, Button, Segmented, Badge } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const books = [
  { name: '自然', print: 62, digital: 36 },
  { name: '科学', print: 40, digital: 38 },
  { name: '文学', print: 97, digital: 58 },
  { name: '艺术', print: 51, digital: 14 },
  { name: '旅行', print: 62, digital: 44 },
  { name: '历史', print: 38, digital: 56 },
]

export default function BooksBars() {
  const [style, show] = useState('占比')
  const [visible, display] = useState<readonly boolean[]>([true, true])
  const total = (book: (typeof books)[number]) =>
    (visible[0] ? book.print : 0) + (visible[1] ? book.digital : 0)
  const [rank, toggle] = useState(false)
  const [category, pick] = useState('文学')
  const shelves = rank ? [...books].sort((a, b) => total(b) - total(a)) : books
  const selected = shelves.findIndex((s) => s.name === category)
  const current = shelves[selected]
  const stacked = style !== '分组'
  return (
    <Card style={grid}>
      <div style={row}>
        <LibraryBig size={18} color="#7163bb" />
        <strong style={{ marginRight: 'auto' }}>书架月报 · 4 月</strong>
        <Segmented aria-label="显示模式" options={['堆叠', '分组', '占比']} value={style} onChange={show} />
      </div>
      <BarChart
        aria-label="分类借阅量"
        labels={shelves.map((s) => s.name)}
        stacked={stacked}
        radius={6}
        horizontal
        percent={style === '占比'}
        onVisibilityChange={display}
        height={300}
        maxBarWidth={23}
        gap={0.3}
        showValues={stacked}
        unit=" 次"
        selected={selected}
        onSelect={(i) => pick(shelves[i].name)}
        series={[
          { name: '纸质书', values: shelves.map((s) => s.print), color: '#7264bf' },
          { name: '电子书', values: shelves.map((s) => s.digital), color: '#dba458' },
        ]}
      />
      <div style={row}>
        <Badge tone="neutral">{current.name}</Badge>
        <span style={quiet} role="status">
          {visible.every(Boolean) ? '合计' : visible[0] ? '纸质书' : '电子书'} {total(current)} 次
          {visible.every(Boolean)
            ? ' · 电子书占 ' + Number(((current.digital / total(current)) * 100).toFixed(1)) + '%'
            : null}
        </span>
        <Button variant="secondary" style={{ marginLeft: 'auto' }} onClick={() => toggle(!rank)}>
          {rank ? (
            <>
              <ListRestart size={16} />
              原始顺序
            </>
          ) : (
            <>
              <ArrowDownWideNarrow size={16} />
              按总数排序
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
