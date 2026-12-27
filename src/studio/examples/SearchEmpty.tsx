import { useState } from 'react'
import { Bookmark, FileText, Search } from 'lucide-react'
import { Badge, Button, Card, Empty, Input } from '../../lib/Primitives.tsx'

const articles = ['访谈记录模板', '设计评审清单', '远程协作指南']

export default function SearchEmpty() {
  const [query, change] = useState('旅行')
  const [starred, save] = useState<string[]>([])
  const matches = articles.filter((title) => title.includes(query.trim()))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .resource-result{animation:resource-in var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
    @keyframes resource-in{from{opacity:0;translate:0 5px}}
   }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Search size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>资源检索</strong>
        <Badge tone="primary" role="status">
          {matches.length} 条结果
        </Badge>
      </div>
      <Input
        aria-label="搜索资源"
        placeholder="按标题搜索资源"
        value={query}
        onChange={(e) => change(e.target.value)}
        maxLength={40}
      />
      {matches.length === 0 ? (
        <Empty
          variant="search"
          title="没有匹配的资源"
          description="试试「设计」，或清空搜索查看全部资源。"
          action={
            <Button variant="secondary" onClick={() => change('')}>
              清空搜索
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {matches.map((title, index) => {
            const active = starred.includes(title)
            return (
              <div
                className="resource-result"
                key={title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  animationDelay: index * 45 + 'ms',
                  background: 'var(--yuani-canvas)',
                  padding: 10,
                  borderRadius: 10,
                }}
              >
                <FileText size={16} color="var(--yuani-muted)" aria-hidden />
                <span style={{ flex: 1 }}>{title}</span>
                <Button
                  aria-label={'收藏' + title}
                  variant="secondary"
                  style={{ padding: 8 }}
                  aria-pressed={active}
                  onClick={() => save(active ? starred.filter((n) => n !== title) : [...starred, title])}
                >
                  <Bookmark
                    size={16}
                    color={active ? 'var(--yuani-primary)' : 'currentColor'}
                    fill={active ? 'var(--yuani-primary)' : 'none'}
                    aria-hidden
                  />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
