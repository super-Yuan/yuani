import { useState } from 'react'
import { ArrowRight, BookOpenCheck, Check, CheckCircle2, Circle } from 'lucide-react'
import { Badge, Breadcrumb, Button, Card } from '../../lib/Primitives.tsx'

const chapters = [
  {
    label: '构图',
    lessons: [
      { title: '三分法', task: '在取景器里打开九宫格，将主体放在任意一处交点上。' },
      { title: '引导线', task: '沿着街道或栏杆取景，让线条汇聚在你的拍摄主体附近。' },
    ],
  },
  {
    label: '光线',
    lessons: [
      { title: '侧光', task: '让物体侧对窗户，观察阴影在表面产生的纹理。' },
      { title: '逆光', task: '在日落时朝向光源拍摄，以天空为背景记录人物的轮廓。' },
    ],
  },
]
const lessons = chapters.flatMap((chapter) => chapter.lessons)

export default function GuideBreadcrumb() {
  const [path, move] = useState(['构图', '三分法'])
  const [learned, complete] = useState<string[]>([])
  const chapter = chapters.find((c) => c.label === path[0])
  const lesson = chapter?.lessons.find((l) => l.title === path[1])
  const options = chapter ? chapter.lessons.map((l) => l.title) : chapters.map((c) => c.label)
  const done = lesson && learned.includes(lesson.title)
  const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .photo-lesson{animation:lesson-in .32s var(--yuani-ease-out)}
      .photo-lesson [aria-pressed=true] svg{animation:lesson-checked .34s var(--yuani-ease-out)}
      @keyframes lesson-in{from{opacity:.35;translate:5px 0}}
      @keyframes lesson-checked{from{scale:.6;rotate:-10deg}60%{scale:1.15}}
    }
  `}</style>
      <div style={row}>
        <BookOpenCheck size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>学习地图</strong>
        <Badge role="status" tone={learned.length === lessons.length ? 'success' : 'primary'}>
          已学 {learned.length} / {lessons.length}
        </Badge>
      </div>
      <Breadcrumb
        aria-label="课程章节"
        items={['摄影课', ...path].map((label) => ({ label, value: label }))}
        separator="/"
        onChange={(value) => move(path.slice(0, path.indexOf(value) + 1))}
      />
      <div className="photo-lesson" key={path.join('/')} style={{ display: 'grid', gap: 12 }}>
        {lesson ? (
          <>
            <div
              style={{
                display: 'grid',
                gap: 8,
                background: 'var(--yuani-canvas)',
                padding: 16,
                borderRadius: 10,
              }}
            >
              <strong>练习 · {lesson.title}</strong>
              <span style={{ color: 'var(--yuani-muted)', lineHeight: 1.75 }}>{lesson.task}</span>
            </div>
            <div style={row}>
              <Button
                style={{ flex: '1 0 auto' }}
                variant={done ? 'secondary' : 'primary'}
                aria-pressed={!!done}
                onClick={() =>
                  complete(
                    done ? learned.filter((name) => name !== lesson.title) : [...learned, lesson.title],
                  )
                }
              >
                {done ? <CheckCircle2 size={16} aria-hidden /> : <Check size={16} aria-hidden />}
                {done ? '已学完' : '标记完成'}
              </Button>
              <Button style={{ flex: '1 0 auto' }} variant="secondary" onClick={() => move([chapter!.label])}>
                章节目录
              </Button>
            </div>
          </>
        ) : (
          options.map((name) => {
            const list = chapters.find((c) => c.label === name)?.lessons.map((l) => l.title) ?? [name]
            const finished = list.every((title) => learned.includes(title))
            return (
              <Button
                key={name}
                variant="secondary"
                style={{ justifyContent: 'flex-start', height: 44 }}
                onClick={() => move([...path, name])}
              >
                {finished ? (
                  <CheckCircle2 size={16} aria-label="已学完" color="var(--yuani-success-text)" />
                ) : (
                  <Circle size={16} aria-hidden color="var(--yuani-control-border)" />
                )}
                {name}
                <ArrowRight size={15} aria-hidden style={{ marginLeft: 'auto' }} />
              </Button>
            )
          })
        )}
      </div>
    </Card>
  )
}
