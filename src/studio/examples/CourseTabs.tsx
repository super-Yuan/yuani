import { useState } from 'react'
import { BookOpen, CircleCheck, LockKeyhole, Trophy } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Tabs } from '../../lib/Primitives.tsx'

const lessons = ['搭建页面栅格', '统一交互状态', '检查键盘导航']
export default function CourseTabs() {
  const [done, mark] = useState([true, false, false])
  const count = done.filter(Boolean).length
  const ready = count === lessons.length
  const [page, select] = useState('lessons')
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <BookOpen size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>界面设计入门</strong>
        <Badge tone={ready ? 'success' : 'primary'} role="status">
          {count} / {lessons.length} 节
        </Badge>
      </div>
      <Tabs
        aria-label="课程进度"
        value={page}
        onChange={select}
        items={[
          {
            value: 'lessons',
            label: '学习清单',
            panel: (
              <div style={{ display: 'grid', gap: 12 }}>
                {lessons.map((lesson, i) => (
                  <label
                    key={lesson}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                      cursor: 'pointer',
                      minHeight: 30,
                    }}
                  >
                    <Checkbox
                      checked={done[i]}
                      onChange={(e) => mark(done.map((d, j) => (i === j ? e.target.checked : d)))}
                    />
                    {lesson}
                  </label>
                ))}
                <Button disabled={!ready} onClick={() => select('result')}>
                  {ready ? '查看学习成果' : '完成全部课程后解锁'}
                </Button>
              </div>
            ),
          },
          {
            value: 'result',
            disabled: !ready,
            label: <>{ready ? <CircleCheck size={14} /> : <LockKeyhole size={14} />}学习成果</>,
            panel: (
              <div
                style={{
                  display: 'grid',
                  justifyItems: 'center',
                  alignContent: 'center',
                  gap: 12,
                  minHeight: 162,
                  color: 'var(--yuani-muted)',
                }}
              >
                <Trophy size={32} color="var(--yuani-warning)" />
                <strong style={{ color: 'var(--yuani-text)', fontSize: 16 }}>三节课全部完成</strong>
                <span>试着用键盘走完一次表单提交。</span>
                <Button
                  variant="secondary"
                  onClick={() => {
                    select('lessons')
                    mark([false, false, false])
                  }}
                >
                  重新学习
                </Button>
              </div>
            ),
          },
        ]}
      />
    </Card>
  )
}
