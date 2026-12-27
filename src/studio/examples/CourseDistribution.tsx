import { useState } from 'react'
import { Card, Statistic, Segmented } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  padding: 22,
  width: '100%',
  maxWidth: 472,
  margin: 'auto',
}
const foot = {
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
  lineHeight: 1.8,
}
export default function CourseDistribution() {
  const [lesson, set] = useState('构图')
  const [score, pick] = useState<number | null>(null)
  const rows =
    lesson === '构图'
      ? ([
          [5, '取景示范很实用'],
          [5, '户外练习最有收获'],
          [4, '希望补充人像构图'],
          [3, '点评时间短了些'],
        ] as const)
      : ([
          [4, '讲解清楚'],
          [2, '实操环节需要更长时间'],
          [4, '希望多演示夜景'],
          [5, '解开了曝光的疑惑'],
          [4, '期待进阶课'],
        ] as const)
  return (
    <Card style={frame}>
      <strong>周末摄影课 · 学员评价</strong>
      <Segmented
        block
        options={['构图', '用光'].map((value) => ({ value, label: value }))}
        value={lesson}
        onChange={(v) => {
          set(v)
          pick(null)
        }}
      />
      <Statistic
        mode="distribution"
        scores={rows.map((r) => r[0])}
        title={lesson + ' · 平均分'}
        selectedScore={score}
        onScoreSelect={pick}
      />
      <div style={foot} aria-live="polite">
        {score === null
          ? '选择分数查看学员的评价。'
          : rows.filter((r) => r[0] === score).map((r) => <div key={r[1]}>{r[1]}</div>)}
      </div>
    </Card>
  )
}
