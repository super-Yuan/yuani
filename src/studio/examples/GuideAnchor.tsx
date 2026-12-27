import { useId, useRef, useState } from 'react'
import { BookOpenCheck, Check } from 'lucide-react'
import { Anchor, Badge, Button, Card } from '../../lib/Primitives.tsx'

const chapters = [
  ['安装', '引入组件包', '将下载的压缩包放到项目根目录，执行以下命令。', 'npm install ./yuani.tgz'],
  ['样式', '按需加载样式', '从组件入口导入按钮时，构建工具会一起加载所需样式。', "import { Button } from 'yuani/ui/Button'"],
  [
    '使用',
    '放置第一个按钮',
    '导入按钮后，在页面中加入按钮标签。',
    '<Button>保存</Button>',
  ],
]
export default function GuideAnchor() {
  const uid = useId(),
    ref = useRef<HTMLDivElement>(null)
  const [read, mark] = useState<number[]>([])
  const items = chapters.map(([label], i) => ({ id: uid + i, label }))
  return (
    <Card style={{ display: 'grid', gap: 20, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
 .guide-chapter:focus-visible, .guide-chapter>div:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:-2px;border-radius:8px}
 @media(prefers-reduced-motion:no-preference){.guide-chapter [aria-pressed=true] svg{animation:guide-checked .35s var(--yuani-ease-out)}@keyframes guide-checked{from{scale:.4;rotate:-35deg}}}
 `}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <BookOpenCheck color="var(--yuani-primary)" size={18} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>接入指南</strong>
        <Badge tone={read.length === chapters.length ? 'success' : 'primary'}>
          已读 {read.length} / {chapters.length}
        </Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'clamp(58px,22%,92px) minmax(0,1fr)', gap: 12 }}>
        <Anchor items={items} container={ref} direction="vertical" aria-label="指南章节" />
        <div
          ref={ref}
          className="guide-chapter"
          tabIndex={0}
          role="region"
          aria-label="章节正文"
          style={{
            height: 226,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--yuani-border) transparent',
          }}
        >
          {chapters.map(([, title, summary, code], i) => {
            const done = read.includes(i)
            return (
              <div
                id={items[i].id}
                key={title}
                style={{
                  minHeight: '100%',
                  boxSizing: 'border-box',
                  padding: '4px 6px 14px 4px',
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0,1fr)',
                  gap: 12,
                  alignContent: 'start',
                }}
              >
                <strong style={{ fontSize: 16 }}>{title}</strong>
                <span style={{ color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }}>{summary}</span>
                <code
                  style={{
                    display: 'block',
                    padding: 12,
                    borderRadius: 10,
                    color: 'var(--yuani-text)',
                    background: 'var(--yuani-canvas)',
                    fontSize: 12,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {code}
                </code>
                <Button
                  style={{ justifySelf: 'start' }}
                  variant={done ? 'secondary' : 'primary'}
                  aria-pressed={done}
                  aria-label={(done ? '取消已读' : '标为已读') + title}
                  onClick={() => mark(done ? read.filter((index) => index !== i) : [...read, i])}
                >
                  {done ? (
                    <>
                      <Check size={15} aria-hidden />
                      已读
                    </>
                  ) : (
                    '标为已读'
                  )}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
