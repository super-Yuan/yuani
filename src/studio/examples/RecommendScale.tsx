import { useState } from 'react'
import { Badge, Button, Card, Progress, Rating } from '../../lib/Primitives.tsx'

const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 18,
}
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
} as const
const sample = [10, 9, 3, 9, 7, 8, 10, 6]
const groups = [
  {
    key: 'promoters',
    label: '推荐者',
    start: 9,
    end: 10,
    color: 'var(--yuani-chart-2)',
  },
  {
    key: 'passives',
    label: '中立者',
    start: 7,
    end: 8,
    color: 'var(--yuani-chart-3)',
  },
  {
    key: 'detractors',
    label: '贬损者',
    start: 0,
    end: 6,
    color: 'var(--yuani-chart-4)',
  },
]

export default function RecommendScale() {
  const [score, rate] = useState<number | null>(null)
  const [submitted, save] = useState<number | null>(null)
  const [selected, inspect] = useState('')
  const answers = submitted === null ? sample : [...sample, submitted]
  const segments = groups.map((g) => ({
    ...g,
    value: answers.filter((v) => v >= g.start && v <= g.end).length,
  }))
  const nps = Math.round(((segments[0].value - segments[2].value) * 100) / answers.length)
  const group = segments.find((g) => g.key === selected)
  return (
    <Card style={{ ...stack, width: '100%', maxWidth: 540, margin: 'auto' }}>
      <div style={row}>
        <strong>会员体验调研</strong>
        <Badge tone={submitted === null ? 'primary' : 'success'}>
          {submitted === null ? '待回答' : '已记录 ' + submitted + ' 分'}
        </Badge>
      </div>
      <span>你有多大可能向朋友推荐这间书店？</span>
      <Rating mode="scale" aria-label="书店推荐意愿" value={score} onChange={rate} />
      <Button
        disabled={score === null || score === submitted}
        onClick={() => {
          save(score)
          inspect(groups.find((g) => score !== null && score >= g.start && score <= g.end)?.key ?? '')
        }}
      >
        {submitted === null ? '提交评分' : '更新评分'}
      </Button>
      <div
        style={{
          ...stack,
          padding: 16,
          gap: 12,
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
        }}
      >
        <div style={row}>
          <strong style={{ fontSize: 18 }}>
            净推荐值 {nps > 0 ? '+' : ''}
            {nps}
          </strong>
          <small>{answers.length} 份答卷</small>
        </div>
        <Progress
          mode="stacked"
          showLabel={false}
          aria-label="推荐度分组"
          selectedKey={selected}
          onSegmentSelect={inspect}
          segments={segments}
        />
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {group
            ? group.label + ' · ' + group.start + ' 至 ' + group.end + ' 分 · ' + group.value + ' 人'
            : '净推荐值等于推荐者占比减去贬损者占比，再乘以 100。'}
        </span>
      </div>
    </Card>
  )
}
