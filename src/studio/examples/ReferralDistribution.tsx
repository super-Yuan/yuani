import { useState } from 'react'
import { Card, Statistic, Rating, Button } from '../../lib/Primitives.tsx'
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
export default function ReferralDistribution() {
  const [scores, set] = useState([10, 9, 9, 7, 8, 10, 7, 6, 4, 0, 10])
  const [v, choose] = useState<number | null>(null)
  return (
    <Card style={frame}>
      <strong>你愿意把这次展览推荐给朋友吗？</strong>
      <Rating mode="scale" aria-label="推荐意愿" value={v} onChange={choose} />
      <div style={{ ...foot, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Button
          disabled={v === null}
          onClick={() => {
            if (v !== null) set([...scores, v])
            choose(null)
          }}
        >
          提交评分
        </Button>
        <Button variant="secondary" disabled={scores.length <= 11} onClick={() => set(scores.slice(0, -1))}>
          撤回一票
        </Button>
      </div>
      <Statistic mode="distribution" scale="0-10" scores={scores} title="推荐意愿均分" readOnly />
    </Card>
  )
}
