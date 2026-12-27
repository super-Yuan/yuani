import { useState } from 'react'
import { NotebookPen } from 'lucide-react'
import { Button, Card, Rating, Segmented } from '../../lib/Primitives.tsx'

const labels = ['低落', '疲惫', '平静', '愉快', '欣喜']
const initial: Record<string, number | null> = { 前天: 2, 昨天: 4, 今天: null }
const layout = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 18,
  width: '100%',
  maxWidth: 460,
  margin: 'auto',
}
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
} as const

export default function MoodDiary() {
  const [day, setDay] = useState('今天')
  const [diary, save] = useState(initial)
  const score = diary[day]
  const days = Object.keys(diary)
  const completed = days.filter((key) => diary[key] !== null).length
  function rate(value: number | null) {
    save({ ...diary, [day]: value })
  }
  return (
    <Card style={layout}>
      <div style={row}>
        <NotebookPen size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>心情日记</strong>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>已记录 {completed} / 3 天</span>
      </div>
      <Segmented aria-label="记录日期" options={days} block value={day} onChange={setDay} />
      <Rating mode="faces" aria-label={day + '的心情'} labels={labels} value={score} onChange={rate} />
      <div
        style={{
          ...row,
          padding: 14,
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
        }}
      >
        <span role="status" style={{ marginRight: 'auto' }}>
          {day} · {score === null ? '还没有记录' : labels[score - 1]}
        </span>
        <Button variant="secondary" disabled={score === null} onClick={() => rate(null)}>
          清除当天
        </Button>
      </div>
    </Card>
  )
}
