import { useState } from 'react'
import { Quote, Shuffle } from 'lucide-react'
import { Card, Typography, Button, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const quotes = [
  ['等一阵风，给风筝一点时间。', '春日散步', '#fff3d9', '#964512'],
  ['窗台的月亮，比屋里那盏灯亮得更久。', '晚归的人', '#eae8ff', '#493398'],
  ['船停在岸边，水却一直在旅行。', '河岸笔记', '#dff5ef', '#115753'],
]
export default function QuoteType() {
  const [index, next] = useState(0),
    [marked, mark] = useState(true)
  const [quote, book, bg, ink] = quotes[index]
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.quote-type-in{animation:quote-type-in .44s var(--yuani-ease-out)} @keyframes quote-type-in{from{opacity:.2;transform:translateY(8px) rotate(-1deg)}}}`}</style>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>每日摘句</strong>
        <Typography variant="caption" tone="muted">
          0{index + 1} / 03
        </Typography>
      </div>
      <div
        key={book}
        className="quote-type-in"
        style={{ ...stack, background: bg, borderRadius: 12, padding: 22, color: ink }}
      >
        <Quote aria-hidden size={24} fill="currentColor" />
        <Typography as="blockquote" variant="title" mark={marked} style={{ color: ink, lineHeight: 1.7 }}>
          {quote}
        </Typography>
        <Typography tone="muted" copyable variant="caption" style={{ color: ink }}>
          《{book}》
        </Typography>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          <Switch checked={marked} onChange={(e) => mark(e.currentTarget.checked)} />
          划重点
        </label>
        <Button onClick={() => next((index + 1) % quotes.length)}>
          <Shuffle aria-hidden size={15} />
          换一句
        </Button>
      </div>
    </Card>
  )
}
