import { useState } from 'react'
import { Button, Card, Input, Sources } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  width: '100%',
  maxWidth: 500,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  fontSize: 'var(--yuani-text-sm)',
} as const
const library = [
  {
    id: 'layout',
    title: 'CSS Grid · 网格布局',
    excerpt: '用于设置行列、轨道尺寸与网格间距。',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_grid_layout',
  },
  {
    id: 'flow',
    title: 'CSS Flexbox · 弹性布局',
    excerpt: '沿主轴排列项目，空间不足时可以换行。',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_flexible_box_layout',
  },
  {
    id: 'color',
    title: 'CSS · 配色方案',
    excerpt: '借助 prefers-color-scheme 判断用户偏好的浅色或深色主题。',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/CSS/@media/prefers-color-scheme',
  },
]
export default function SearchSources() {
  const [query, search] = useState('')
  const [choice, choose] = useState('layout')
  const filtered = library.filter((item) =>
    (item.title + item.excerpt).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const active = filtered.find((item) => item.id === choice) ?? filtered[0]
  return (
    <Card style={frame}>
      <strong>前端知识库</strong>
      <Input
        aria-label="搜索资料"
        value={query}
        placeholder="输入布局、配色或 Grid"
        onChange={(e) => search(e.currentTarget.value)}
      />
      <Sources title="匹配资料" items={filtered} selectedId={active?.id ?? ''} onSelect={choose} />
      <div style={row}>
        <span role="status" style={{ marginRight: 'auto', color: 'var(--yuani-muted)' }}>
          {active ? '当前资料 · ' + active.title : '试试其他关键词'}
        </span>
        <Button variant="secondary" disabled={!query} onClick={() => search('')}>
          清空搜索
        </Button>
      </div>
    </Card>
  )
}
