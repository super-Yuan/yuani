import { useState } from 'react'
import { BookOpen, Bookmark, FileText, Folder, Layers, LockKeyhole } from 'lucide-react'
import { Badge, Card, NavigationMenu } from '../../lib/Primitives.tsx'

const pages = [
  { label: '版式规范', description: '正文按 24 像素行高排版，段落之间保留一行间距。', minutes: 4 },
  { label: '插图指南', description: '用简洁的几何轮廓描绘人物与场景，优先保留主体的动作。', minutes: 6 },
  { label: '采访提纲', description: '先确认采访主题和可公开范围，留出时间追问关键细节。', minutes: 3 },
  { label: '发稿清单', description: '核对作者署名、封面版权、链接和发布时间。', minutes: 2 },
]
const docs = pages.map(({ label }) => ({ value: label, label, icon: <FileText /> }))
const items = [
  { value: 'design', label: '视觉设计', icon: <Layers />, children: docs.slice(0, 2) },
  { value: 'edit', label: '编辑手册', icon: <Folder />, children: docs.slice(2) },
  { value: 'admin', label: '管理设置', icon: <LockKeyhole />, disabled: true },
]

export default function LibraryNavigation() {
  const [selected, choose] = useState('版式规范')
  const page = pages.find((item) => item.label === selected)!
  return (
    <Card style={{ display: 'grid', gap: 16, containerType: 'inline-size' }}>
      <style>{`
    .library-navigation-frame{display:grid;grid-template-columns:155px minmax(0,1fr);gap:16px;align-items:start}
    .library-navigation-note{padding:18px;display:grid;gap:12px;background:var(--yuani-canvas);border-radius:10px}
    @container(max-width:360px){.library-navigation-frame{grid-template-columns:minmax(0,1fr)}}
    @media(prefers-reduced-motion:no-preference){
      .library-navigation-note{animation:library-note .32s var(--yuani-ease-out)}
      @keyframes library-note{from{opacity:.2;translate:5px 0}}
    }
  `}</style>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <BookOpen size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>知识空间</strong>
        <Badge tone="primary">4 篇文档</Badge>
      </div>
      <div className="library-navigation-frame">
        <NavigationMenu
          aria-label="文档分组"
          direction="vertical"
          value={selected}
          onChange={choose}
          defaultExpanded={['design']}
          items={items}
        />
        <div aria-live="polite">
          <div key={selected} className="library-navigation-note">
            <Bookmark size={22} aria-hidden color="var(--yuani-primary)" fill="var(--yuani-primary-soft)" />
            <strong style={{ fontSize: 16 }}>{selected}</strong>
            <div style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--yuani-muted)' }}>
              {page.description}
            </div>
            <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>阅读约 {page.minutes} 分钟</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
