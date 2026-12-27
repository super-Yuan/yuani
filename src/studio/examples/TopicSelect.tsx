import { useState } from 'react'
import { BookOpen, PenTool, Camera, Bookmark, BookmarkCheck } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const categories = [
  {
    value: '设计',
    label: '设计',
    icon: <PenTool size={16} />,
    children: [
      { value: '插画', label: '插画' },
      { value: '排版', label: '排版' },
    ],
  },
  {
    value: '摄影',
    label: '摄影',
    icon: <Camera size={16} />,
    children: [
      { value: '构图', label: '构图' },
      { value: '用光', label: '用光' },
    ],
  },
]
const courses = [
  ['插画', '画出四季植物', '6 课时'],
  ['排版', '杂志里的网格', '4 课时'],
  ['构图', '街头摄影构图', '5 课时'],
  ['用光', '窗边的自然光', '3 课时'],
]
export default function TopicSelect() {
  const [topic, set] = useState('设计')
  const [saved, collect] = useState<string[]>([])
  const parent = categories.find((item) => item.value === topic)
  const results = courses.filter(
    ([tag]) => !topic || topic === tag || parent?.children.some((item) => item.value === tag),
  )
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .topic-select-course{animation:course-enter .3s var(--yuani-ease-out) backwards}
 .topic-select-course [aria-pressed=true] svg{animation:course-mark .32s cubic-bezier(.2,.8,.2,1.3)}
 @keyframes course-enter{from{opacity:0;translate:0 5px}}
 @keyframes course-mark{from{scale:.65;rotate:-8deg}}
 }
 `}</style>
      <div style={row}>
        <BookOpen size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>灵感课堂</strong>
        <Badge tone="primary" role="status">
          已收藏 {saved.length} 门
        </Badge>
      </div>
      <Select
        mode="tree"
        aria-label="课程分类"
        items={categories}
        placeholder="全部课程"
        value={topic}
        onChange={set}
        defaultExpanded={['设计']}
        showPath
      />
      <div style={muted} role="status">
        {topic || '全部课程'} · 共 {results.length} 门
      </div>
      <div key={topic} style={{ ...stack, gap: 12 }}>
        {results.map(([tag, name, count], i) => {
          const selected = saved.includes(tag)
          const Icon = selected ? BookmarkCheck : Bookmark
          return (
            <div
              key={tag}
              className="topic-select-course"
              style={{
                ...row,
                flexWrap: 'nowrap',
                borderTop: '1px solid var(--yuani-border)',
                paddingTop: 12,
                animationDelay: i * 35 + 'ms',
              }}
            >
              <div style={{ ...stack, gap: 4, marginRight: 'auto' }}>
                <strong>{name}</strong>
                <span style={muted}>
                  {tag} · {count}
                </span>
              </div>
              <Button
                variant="secondary"
                style={{ paddingInline: 9 }}
                aria-pressed={selected}
                aria-label={(selected ? '取消收藏' : '收藏') + name}
                onClick={() => collect(selected ? saved.filter((v) => v !== tag) : [...saved, tag])}
              >
                <Icon size={16} aria-hidden color={selected ? 'var(--yuani-primary)' : undefined} />
              </Button>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
