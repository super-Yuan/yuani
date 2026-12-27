import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Rating } from '../../lib/Primitives.tsx'

const rounds = ['选题共创', '实操演练', '作品点评']
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
} as const
const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}

export default function WorkshopFaces() {
  const [scores, setScores] = useState<Record<string, number | null>>({})
  const [result, save] = useState('')
  const list = Object.values(scores).filter((n): n is number => n !== null)
  const average = list.length
    ? (list.reduce((sum, score) => sum + score, 0) / list.length).toFixed(1)
    : '—'
  return (
    <Card style={{ maxWidth: 460, width: '100%', margin: 'auto' }}>
      <form
        style={stack}
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          save(rounds.map((key) => data.get(key) + ' 分').join(' · '))
        }}
        onReset={() => {
          setScores({})
          save('')
        }}
      >
        <div style={row}>
          <strong>摄影工作坊复盘</strong>
          <Badge tone="primary">平均 {average} 分</Badge>
        </div>
        {rounds.map((key) => (
          <div key={key} style={{ ...stack, gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{key}</span>
            <Rating
              mode="faces"
              name={key}
              aria-label={key}
              clearable={false}
              onChange={(next) => {
                setScores({ ...scores, [key]: next })
                save('')
              }}
            />
          </div>
        ))}
        <span role="status" style={{ fontSize: 13 }}>
          {result ? '已提交 · ' + result : '已评价 ' + list.length + ' / 3 个环节'}
        </span>
        <div style={row}>
          <Button type="reset" variant="secondary">
            <RotateCcw size={14} aria-hidden />
            重置
          </Button>
          <Button type="submit" disabled={list.length !== rounds.length || !!result}>
            提交评价
          </Button>
        </div>
      </form>
    </Card>
  )
}
