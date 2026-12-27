import { useState } from 'react'
import { Gift, Sparkles, ShieldCheck, BookOpen } from 'lucide-react'
import { Button, Card, Badge } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const notes = [
  { title: '新功能', description: '现在可以把常用模板固定到首页。', icon: Sparkles },
  { title: '账户安全', description: '登录记录新增按设备筛选。', icon: ShieldCheck },
  { title: '使用指南', description: '新增快捷键与批量操作教程。', icon: BookOpen },
]
export default function DotBadge() {
  const [viewed, set] = useState<number[]>([])
  const [index, open] = useState<number | null>(null)
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <Gift size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>更新速览</strong>
        <Badge role="status" tone={viewed.length === 3 ? 'success' : 'neutral'}>
          已读 {viewed.length} / 3
        </Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }}>
        {notes.map(({ title, icon: Icon }, i) => (
          <Badge mode="count" key={title} dot={!viewed.includes(i)} aria-label={title + '有更新'}>
            <Button
              variant={index === i ? 'primary' : 'secondary'}
              aria-pressed={index === i}
              style={{ width: '100%', flexDirection: 'column', padding: '14px 0', fontSize: 13 }}
              onClick={() => {
                open(i)
                set([...new Set([...viewed, i])])
              }}
            >
              <Icon size={20} aria-hidden />
              {title}
            </Button>
          </Badge>
        ))}
      </div>
      <div
        role="status"
        style={{
          background: 'var(--yuani-canvas)',
          borderRadius: 10,
          padding: 14,
          color: 'var(--yuani-muted)',
          lineHeight: 1.7,
          fontSize: 13,
        }}
      >
        {index !== null
          ? notes[index].description
          : viewed.length
            ? '已读完本期更新。'
            : '选择上方栏目查看更新，读过的红点会消失。'}
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          set(viewed.length === 3 ? [] : [0, 1, 2])
          open(null)
        }}
      >
        {viewed.length === 3 ? '模拟新版本' : '全部已读'}
      </Button>
    </Card>
  )
}
