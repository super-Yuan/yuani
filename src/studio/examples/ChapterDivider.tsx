import { useState } from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { Card, Typography, Divider, Button, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const journal = [
  ['第一章', '集合', '清晨七点，旧车站大钟下见。'],
  ['第二章', '穿过老街', '从花市向东走，巷口有一家百年茶铺。'],
  ['第三章', '抵达钟楼', '沿台阶登上顶层，俯瞰整座城。'],
]
export default function ChapterDivider() {
  const [page, read] = useState(0),
    [position, align] = useState('居中')
  const [part, title, text] = journal[page]
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>漫步旧城</strong>
        <Typography variant="caption" tone="muted">
          {page + 1} / 3
        </Typography>
      </div>
      <Segmented
        block
        aria-label="章节标题对齐"
        value={position}
        options={['居左', '居中', '居右']}
        onChange={align}
      />
      <div style={{ ...stack, gap: 12, padding: 20, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <Divider
          align={position === '居左' ? 'start' : position === '居中' ? 'center' : 'end'}
          style={{ borderColor: 'var(--yuani-control-border)' }}
        >
          <strong key={page}>{part}</strong>
        </Divider>
        <Typography variant="title">{title}</Typography>
        <Typography style={{ minHeight: 56 }}>{text}</Typography>
        <Divider variant="dashed" style={{ borderColor: 'var(--yuani-control-border)' }} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" disabled={!page} onClick={() => read(page - 1)}>
          上一章
        </Button>
        <Button onClick={() => read((page + 1) % 3)}>
          {page === 2 ? '重新阅读' : '下一章'}
          <ArrowRight size={15} aria-hidden />
        </Button>
      </div>
    </Card>
  )
}
