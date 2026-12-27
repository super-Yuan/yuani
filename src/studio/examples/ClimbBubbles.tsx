import { useState } from 'react'
import { Mountain, Bookmark, Check } from 'lucide-react'
import { Card, BubbleChart, Segmented, Button, Statistic, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  justifyContent: 'space-between',
  background: 'var(--yuani-canvas)',
  padding: '14px 16px',
  borderRadius: 12,
}

const routes = [
  { label: '暖风', group: '垂直墙', x: 1, attempts: [54, 63], clears: [49, 53] },
  { label: '石桥', group: '仰角墙', x: 2, attempts: [82, 55], clears: [55, 30] },
  { label: '折线', group: '垂直墙', x: 3, attempts: [68, 39], clears: [52, 31] },
  { label: '飞跃', group: '仰角墙', x: 4, attempts: [42, 74], clears: [16, 34] },
  { label: '薄雾', group: '垂直墙', x: 5, attempts: [38, 27], clears: [24, 10] },
  { label: '斜阳', group: '仰角墙', x: 6, attempts: [31, 46], clears: [8, 10] },
  { label: '天台', group: '垂直墙', x: 7, attempts: [16, 24], clears: [2, 7] },
]
export default function ClimbBubbles() {
  const [gym, choose] = useState('北馆')
  const [index, pick] = useState(1)
  const [saved, save] = useState<string[]>([])
  const site = gym === '北馆' ? 0 : 1
  const data = routes.map(({ attempts, clears, ...p }) => ({
    ...p,
    size: attempts[site],
    clears: clears[site],
    y: Math.round((100 * clears[site]) / attempts[site]),
  }))
  const r = data[index]
  const name = gym + ' · ' + r.label
  const added = saved.includes(name)
  return (
    <Card style={stack}>
      <div style={row}>
        <Mountain size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>本周攀岩路线</strong>
        <Segmented aria-label="选择岩馆" options={['北馆', '南馆']} value={gym} onChange={choose} />
      </div>
      <BubbleChart
        aria-label="各级攀岩路线的挑战人数和完攀率"
        data={data}
        xLabel="难度等级"
        xUnit=" 级"
        yLabel="完攀率"
        unit="%"
        sizeLabel="挑战人数"
        sizeUnit=" 人"
        selected={index}
        onSelect={pick}
        zeroBaseline
      />
      <div style={{ ...panel, gap: 16 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong>
            {r.label} · V{r.x}
          </strong>
          <Badge>{r.group}</Badge>
        </div>
        <Statistic
          title="完攀人数"
          value={r.clears}
          suffix={' / ' + r.size}
          duration={420}
          valueStyle={{ fontSize: 22 }}
        />
        <Button
          variant="secondary"
          aria-pressed={added}
          onClick={() => save(added ? saved.filter((k) => k !== name) : [...saved, name])}
        >
          {added ? <Check size={15} /> : <Bookmark size={15} />}
          {added ? '已加入' : '加入计划'}
        </Button>
      </div>
      <div style={row} aria-live="polite">
        <span style={quiet}>训练计划 · {saved.length} 条</span>
        {saved.length ? (
          saved.map((k) => (
            <Badge tone="success" key={k}>
              {k}
            </Badge>
          ))
        ) : (
          <span style={quiet}>选择气泡，收藏想挑战的路线。</span>
        )}
      </div>
    </Card>
  )
}
