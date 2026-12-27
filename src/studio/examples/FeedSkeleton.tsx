import { useEffect, useState } from 'react'
import { BookOpen, PenTool, Palette, Lightbulb, type LucideIcon } from 'lucide-react'
import { Badge, Button, Card, Skeleton } from '../../lib/Primitives.tsx'

const stories: [string, string, LucideIcon, string][] = [
  ['拆解一次设计评审', '设计协作 · 5 分钟', PenTool, 'primary'],
  ['从自然光中提取色彩', '色彩研究 · 8 分钟', Palette, 'success'],
  ['灵感收集的三个习惯', '团队分享 · 4 分钟', Lightbulb, 'warning'],
]
export default function FeedSkeleton() {
  const [count, reveal] = useState(1)
  const [running, run] = useState(false)
  const complete = count === stories.length
  useEffect(() => {
    if (!running || complete) return
    const timer = window.setTimeout(() => reveal(count + 1), 650)
    return () => window.clearTimeout(timer)
  }, [running, complete, count])
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <BookOpen size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>今日推荐</strong>
        <Badge tone={complete ? 'success' : 'primary'} role="status">
          {count} / {stories.length} 篇
        </Badge>
      </div>
      {stories.map(([title, subtitle, Icon, tone], index) => (
        <div
          key={title}
          style={{
            display: 'grid',
            gap: 12,
            alignItems: 'center',
            gridTemplateColumns: '52px minmax(0,1fr)',
          }}
        >
          <Skeleton variant="rect" height={46} loading={index >= count}>
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                height: 46,
                borderRadius: 8,
                background: 'var(--yuani-' + tone + '-soft)',
                color: 'var(--yuani-' + tone + '-text)',
              }}
            >
              <Icon size={21} aria-hidden />
            </span>
          </Skeleton>
          <Skeleton loading={index >= count} lines={2} height={12}>
            <strong>{title}</strong>
            <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 4 }}>{subtitle}</div>
          </Skeleton>
        </div>
      ))}
      <Button
        onClick={() => {
          if (complete) {
            reveal(0)
            run(true)
          } else run(!running)
        }}
      >
        {complete ? '重新加载' : running ? '暂停加载' : count === 1 ? '加载后续文章' : '继续加载'}
      </Button>
    </Card>
  )
}
