import { useState } from 'react'
import { LibraryBig } from 'lucide-react'
import { Link, Card, Icon, Button, Typography, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const guides = [
  ['React', '构建交互界面', 'https://zh-hans.react.dev/learn'],
  ['MDN', 'CSS 样式与布局', 'https://developer.mozilla.org/zh-CN/docs/Web/CSS'],
  ['TypeScript', '类型系统入门', 'https://www.typescriptlang.org/docs/handbook/intro.html'],
]
export default function ResourceLink() {
  const [saved, update] = useState(['React']),
    [only, toggle] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <LibraryBig size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>开发书架</strong>
        <label style={{ ...row, gap: 8 }}>
          <Switch checked={only} onChange={(e) => toggle(e.currentTarget.checked)} />
          只看收藏
        </label>
      </div>
      {guides
        .filter(([name]) => !only || saved.includes(name))
        .map(([name, description, href]) => {
          const active = saved.includes(name)
          return (
            <div
              key={name}
              style={{ ...row, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 12 }}
            >
              <div style={{ ...stack, gap: 6, flex: 1 }}>
                <div>
                  <Link href={href} target="_blank">
                    {name} <Icon name="external-link" size={14} />
                  </Link>
                </div>
                <Typography tone="muted" variant="caption">
                  {description}
                </Typography>
              </div>
              <Button
                variant="secondary"
                aria-label={(active ? '取消收藏' : '收藏') + name}
                aria-pressed={active}
                onClick={() => update(active ? saved.filter((v) => v !== name) : [...saved, name])}
              >
                <Icon
                  key={String(active)}
                  name="star"
                  size={16}
                  color={active ? 'var(--yuani-warning-text)' : 'currentColor'}
                  fill={active ? 'var(--yuani-warning)' : 'none'}
                />
              </Button>
            </div>
          )
        })}
      {only && !saved.length && <div role="status">暂无收藏，关闭筛选即可浏览全部资源。</div>}
      <Typography variant="caption" tone="muted">
        已收藏 {saved.length} 项 · 文档链接会在新标签页打开。
      </Typography>
    </Card>
  )
}
