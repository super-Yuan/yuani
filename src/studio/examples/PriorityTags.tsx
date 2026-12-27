import { useState } from 'react'
import { Newspaper, Flag, Star } from 'lucide-react'
import { Card, Tag, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const articles = ['老街的春日集市', '沿河书店地图', '咖啡师的一天']
export default function PriorityTags() {
  const [queue, change] = useState([articles[1]])
  return (
    <Card style={stack}>
      <div style={row}>
        <Newspaper size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>编辑部 · 本周选题</strong>
        <Badge role="status" tone="warning">
          优先 {queue.length} 篇
        </Badge>
      </div>
      {articles.map((name, i) => (
        <div key={name} style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 12 }}>
          <strong style={{ marginInlineEnd: 'auto' }}>{name}</strong>
          <Tag
            checkable
            tone="warning"
            icon={<Flag size={14} />}
            aria-label={name + '优先处理'}
            checked={queue.includes(name)}
            onChange={(checked) =>
              change(checked ? [...queue, name] : queue.filter((item) => item !== name))
            }
          >
            优先
          </Tag>
          <Tag
            checkable
            tone="success"
            icon={<Star size={14} />}
            aria-label={name + '推荐'}
            defaultChecked={i === 0}
          >
            推荐
          </Tag>
        </div>
      ))}
      <div style={{ background: 'var(--yuani-canvas)', borderRadius: 10, padding: 12, fontSize: 13 }}>
        优先队列 · {queue.join(' → ') || '暂无稿件'}
      </div>
    </Card>
  )
}
