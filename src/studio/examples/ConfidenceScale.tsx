import { useState } from 'react'
import { Mic, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Rating } from '../../lib/Primitives.tsx'

const labels = ['毫无把握', '', '', '', '', '有些信心', '', '', '', '', '信心十足']
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flexWrap: 'wrap',
} as const
const layout = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
}

export default function ConfidenceScale() {
  const [before, setBefore] = useState<number | null>(null)
  const [after, setAfter] = useState<number | null>(null)
  const difference = before === null || after === null ? null : after - before
  return (
    <Card style={layout}>
      <div style={row}>
        <Mic size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>即兴演讲练习</strong>
        <Badge tone="primary">信心自评</Badge>
      </div>
      <span>练习前 · 面对听众，你有多少把握？</span>
      <Rating
        mode="scale"
        aria-label="练习前"
        labels={labels}
        value={before}
        onChange={setBefore}
        readOnly={after !== null}
      />
      <span>练习后 · 现在再讲一次呢？</span>
      <Rating
        mode="scale"
        aria-label="练习后"
        labels={labels}
        value={after}
        onChange={setAfter}
        disabled={before === null}
      />
      <div
        style={{
          ...row,
          background: 'var(--yuani-canvas)',
          padding: 14,
          borderRadius: 12,
        }}
      >
        <span role="status" style={{ marginRight: 'auto' }}>
          {difference === null
            ? before === null
              ? '请先给练习前的自己打分'
              : '练习完成后填写第二项'
            : difference === 0
              ? '两次自评持平'
              : (difference > 0 ? '信心提升 ' : '信心下降 ') + Math.abs(difference) + ' 分'}
        </span>
        <Button
          variant="secondary"
          disabled={before === null}
          onClick={() => {
            setBefore(null)
            setAfter(null)
          }}
        >
          <RotateCcw size={14} aria-hidden />
          重测
        </Button>
      </div>
    </Card>
  )
}
