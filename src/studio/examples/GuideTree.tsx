import { useState } from 'react'
import { BookOpen, CircleCheck, CirclePlay, LockKeyhole } from 'lucide-react'
import { Badge, Button, Card, Tree } from '../../lib/Primitives.tsx'

const lessons = [
  { name: '制订访谈提纲', minutes: 6 },
  { name: '整理研究笔记', minutes: 8 },
  { name: '提炼关键洞察', minutes: 12 },
]

export default function GuideTree() {
  const [done, finish] = useState([0])
  const [current, select] = useState('1')
  const lesson = lessons[Number(current)]
  const complete = done.length === lessons.length
  const items = [
    {
      value: 'research',
      label: '用户研究入门',
      icon: <BookOpen size={16} aria-hidden />,
      children: lessons.map(({ name }, i) => {
        const blocked = i > 0 && !done.includes(i - 1)
        return {
          value: String(i),
          label: name,
          disabled: blocked,
          icon: done.includes(i) ? (
            <CircleCheck size={16} style={{ color: 'var(--yuani-success-text)' }} aria-hidden />
          ) : blocked ? (
            <LockKeyhole size={15} aria-hidden />
          ) : (
            <CirclePlay size={16} aria-hidden />
          ),
        }
      }),
    },
  ]
  function proceed() {
    if (complete) {
      finish([])
      select('0')
      return
    }
    const next = done.includes(Number(current)) ? done : [...done, Number(current)]
    finish(next)
    if (next.length < lessons.length) select(String(next.length))
  }
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <style>{`@media(prefers-reduced-motion:no-preference){.guide-tree-progress {transition:width .36s var(--yuani-ease-out)}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <strong style={{ fontSize: 16 }}>课程目录</strong>
        <Badge role="status" tone={complete ? 'success' : 'primary'}>
          {complete ? '全部完成' : done.length + ' / ' + lessons.length + ' 节'}
        </Badge>
      </div>
      <div style={{ height: 6, borderRadius: 8, background: 'var(--yuani-canvas)', overflow: 'hidden' }}>
        <div
          className="guide-tree-progress"
          style={{
            width: (100 * done.length) / lessons.length + '%',
            height: '100%',
            background: complete ? 'var(--yuani-success)' : 'var(--yuani-primary)',
            borderRadius: 8,
          }}
        />
      </div>
      <Tree
        aria-label="课程章节"
        items={items}
        defaultExpanded={['research']}
        value={current}
        onChange={select}
      />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          paddingTop: 14,
          borderTop: '1px solid var(--yuani-border)',
        }}
      >
        <div style={{ marginRight: 'auto' }}>
          <strong>{complete ? '已完成全部课程' : (lesson?.name ?? '用户研究入门')}</strong>
          <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 4 }}>
            {complete
              ? '共 26 分钟'
              : lesson
                ? lesson.minutes + ' 分钟 · ' + (done.includes(Number(current)) ? '已学完' : '按顺序解锁')
                : '共 3 节 · 26 分钟'}
          </div>
        </div>
        <Button onClick={proceed} disabled={!complete && !lesson}>
          {complete ? '重新学习' : done.includes(Number(current)) ? '继续学习' : '标记学完'}
        </Button>
      </div>
    </Card>
  )
}
