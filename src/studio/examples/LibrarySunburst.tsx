import { useState } from 'react'
import { BookOpen, Clock3, LibraryBig } from 'lucide-react'
import { Card, Segmented, SunburstChart, Statistic } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

const shelf = [
  {
    label: '文学',
    color: '#be5f5d',
    books: [
      ['小说', 7, 26, 3, 14],
      ['散文', 2, 5, 5, 12],
      ['诗歌', 3, 6, 2, 8],
    ],
  },
  {
    label: '科学',
    color: '#3569c6',
    books: [
      ['天文', 2, 12, 4, 23],
      ['自然', 3, 9, 3, 10],
    ],
  },
  {
    label: '艺术',
    color: '#3c9e85',
    books: [
      ['摄影', 4, 8, 2, 7],
      ['建筑', 1, 6, 3, 18],
    ],
  },
] as const
export default function LibrarySunburst() {
  const [quarter, choose] = useState('第一季')
  const [mode, measure] = useState('时长')
  const [selected, pick] = useState<number | null>(null)
  const hours = mode === '时长'
  const unit = hours ? '小时' : '本'
  const data = shelf.map(({ label, color, books }) => ({
    label,
    color,
    children: books.map(([label, count1, time1, count2, time2]) => ({
      label,
      value: quarter === '第一季' ? (hours ? time1 : count1) : hours ? time2 : count2,
    })),
  }))
  const flat = data.flatMap((n) => [
    { label: n.label, value: n.children.reduce((s, b) => s + b.value, 0) },
    ...n.children,
  ])
  const total = data.flatMap((g) => g.children).reduce((s, b) => s + b.value, 0)
  const current = selected === null ? { label: '全部', value: total } : flat[selected]
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={19} color="#375b9d" />
        <strong style={{ marginRight: 'auto' }}>阅读年轮</strong>
        <Segmented value={quarter} options={['第一季', '第二季']} onChange={choose} aria-label="阅读季度" />
      </div>
      <div
        style={{
          ...row,
          background: 'var(--yuani-canvas)',
          padding: '14px 16px',
          borderRadius: 12,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'grid', gap: 4 }}>
          <span style={quiet}>
            {current.label} · 本季占比 {Math.round((100 * current.value) / total)}%
          </span>
          <Statistic value={current.value} valueStyle={{ fontSize: 24 }} suffix={unit} duration={390} />
        </div>
        <Segmented
          value={mode}
          options={[
            { value: '时长', label: '时长', icon: <Clock3 size={14} /> },
            { value: '册数', label: '册数', icon: <LibraryBig size={14} /> },
          ]}
          onChange={measure}
          aria-label="统计口径"
        />
      </div>
      <SunburstChart
        data={data}
        innerRadius={0.43}
        height={276}
        selected={selected}
        onSelect={pick}
        onDrill={pick}
        aria-label={'季度阅读' + mode}
        unit={' ' + unit}
        centerLabel="本季"
        legend={false}
      />
      <div style={{ ...stack, gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>门类占比</strong>
          <span style={quiet}>
            本季合计 {total} {unit}
          </span>
        </div>
        <div style={{ height: 10, display: 'flex', borderRadius: 10, overflow: 'hidden' }} aria-hidden>
          {data.map((g) => (
            <div
              className="read-share"
              key={g.label}
              style={{
                width: (100 * g.children.reduce((s, b) => s + b.value, 0)) / total + '%',
                background: g.color,
              }}
            />
          ))}
        </div>
        <div style={{ ...row, columnGap: 16 }}>
          {data.map((g) => (
            <span style={{ ...row, ...quiet, gap: 6 }} key={g.label}>
              <i aria-hidden style={{ width: 9, height: 9, borderRadius: 3, background: g.color }} />
              {g.label} {+((100 * g.children.reduce((s, b) => s + b.value, 0)) / total).toFixed(1)}%
            </span>
          ))}
        </div>
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){.read-share{transition:width .52s var(--yuani-ease-out)}}`}</style>
      <span style={quiet}>试试切换时长和册数，找到本季阅读最久的门类。点选内圈深入子类。</span>
    </Card>
  )
}
