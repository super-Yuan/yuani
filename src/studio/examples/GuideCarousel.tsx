import { useState } from 'react'
import { ArrowRight, BookOpen, CircleCheck, FileText, FolderPlus, Tags, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Carousel } from '../../lib/Primitives.tsx'

const guide = [
  {
    title: '新建笔记本',
    hint: '按项目整理资料，先为笔记本起个名字。',
    Icon: FolderPlus,
    paper: '#edf3ff',
    ink: '#285dea',
  },
  {
    title: '记录灵感',
    hint: '从一个标题开始，随时补上文字和图片。',
    Icon: FileText,
    paper: '#f2efff',
    ink: '#7152c9',
  },
  { title: '添加标签', hint: '给笔记标上主题，下次检索更快。', Icon: Tags, paper: '#e4f8f3', ink: '#007862' },
]

export default function GuideCarousel() {
  const [index, go] = useState(0)
  const [done, finish] = useState(false)
  const stack = {
    display: 'grid',
    justifyItems: 'center',
    gap: 10,
    textAlign: 'center',
    padding: 16,
    borderRadius: 10,
  } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
     .guide-illustration{animation:guide-in .4s var(--yuani-ease-out) both}
     @keyframes guide-in{from{opacity:.25;translate:0 6px;scale:.9}}
    }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <BookOpen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>笔记入门</strong>
        <Badge tone={done ? 'success' : 'primary'}>
          {done ? '已完成' : index + 1 + ' / ' + guide.length}
        </Badge>
      </div>
      {done ? (
        <div
          style={{ ...stack, background: 'var(--yuani-success-soft)' }}
          role="status"
          className="guide-illustration"
        >
          <CircleCheck size={40} color="var(--yuani-success-text)" aria-hidden />
          <strong style={{ fontSize: 16 }}>已读完入门指南</strong>
          <span style={{ color: 'var(--yuani-muted)' }}>创建、记录、整理，三步完成一篇笔记。</span>
        </div>
      ) : (
        <Carousel
          aria-label="笔记入门指引"
          current={index}
          onChange={go}
          loop={false}
          items={guide.map(({ title, hint, Icon, paper, ink }, i) => ({
            label: title,
            content: (
              <div
                style={{
                  ...stack,
                  background: paper,
                  height: '100%',
                  boxSizing: 'border-box',
                  alignContent: 'center',
                }}
              >
                <div
                  className={i === index ? 'guide-illustration' : undefined}
                  aria-hidden
                  style={{ position: 'relative', padding: 8 }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 8,
                      background: ink,
                      borderRadius: 14,
                      rotate: '-13deg',
                      opacity: 0.18,
                    }}
                  />
                  <div
                    style={{
                      position: 'relative',
                      display: 'grid',
                      placeItems: 'center',
                      width: 64,
                      height: 64,
                      background: 'white',
                      borderRadius: 14,
                      rotate: '5deg',
                    }}
                  >
                    <Icon size={32} strokeWidth={1.7} color={ink} />
                  </div>
                </div>
                <strong style={{ fontSize: 17 }}>{title}</strong>
                <div style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{hint}</div>
              </div>
            ),
          }))}
        />
      )}
      <Button
        variant={done ? 'secondary' : 'primary'}
        onClick={() => {
          if (done) {
            go(0)
            finish(false)
          } else if (index === guide.length - 1) finish(true)
          else go(index + 1)
        }}
      >
        {done ? (
          <>
            <RotateCcw size={16} aria-hidden />
            重新查看
          </>
        ) : index === guide.length - 1 ? (
          '完成引导'
        ) : (
          <>
            下一步
            <ArrowRight size={16} aria-hidden />
          </>
        )}
      </Button>
    </Card>
  )
}
