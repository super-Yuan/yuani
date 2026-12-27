import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { Card, Tag, Badge, Button, Grid } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const books = [
  { title: '城市里的野花', topic: '自然', minutes: 8 },
  { title: '漫游水乡小巷', topic: '旅行', minutes: 12 },
  { title: '雨天的街头光影', topic: '摄影', minutes: 6 },
  { title: '在山谷里观鸟', topic: '自然', minutes: 10 },
]
export default function TopicTags() {
  const [topics, select] = useState(['自然', '摄影'])
  const list = books.filter((book) => !topics.length || topics.includes(book.topic))
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>午休阅读清单</strong>
        <Button variant="secondary" disabled={!topics.length} onClick={() => select([])}>
          全部主题
        </Button>
      </div>
      <Tag
        mode="group"
        aria-label="阅读主题"
        options={['自然', '摄影', '旅行']}
        value={topics}
        onChange={select}
      />
      <div role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        {list.length} 篇 · 预计 {list.reduce((sum, book) => sum + book.minutes, 0)} 分钟读完
      </div>
      <Grid columns={{ base: 1, sm: 2 }} gap={10} animated>
        {list.map((book) => (
          <div
            key={book.title}
            style={{
              ...stack,
              padding: 15,
              gap: 10,
              borderRadius: 10,
              background: 'var(--yuani-canvas)',
            }}
          >
            <div style={row}>
              <Badge tone={book.topic === '自然' ? 'success' : 'primary'}>{book.topic}</Badge>
              <small>{book.minutes} 分钟</small>
            </div>
            <strong>{book.title}</strong>
          </div>
        ))}
      </Grid>
    </Card>
  )
}
