import { useState } from 'react'
import { ClipboardCheck, CircleCheck } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Collapse } from '../../lib/Primitives.tsx'

const groups = [
  { value: 'copy', title: '内容校对', tasks: ['核对讲师姓名与简介', '确认字幕和音频同步'] },
  { value: 'preview', title: '播放测试', tasks: ['检查章节跳转位置', '在手机上试播完整课程'] },
]
const keys = groups.map((group) => group.value)
const total = groups.flatMap((group) => group.tasks).length
const initial = [groups[0].tasks[0]]

export default function ReviewCollapse() {
  const [opened, expand] = useState(keys)
  const [checked, update] = useState(initial)
  const [done, finish] = useState(false)
  const allOpen = opened.length === keys.length
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={row}>
        <ClipboardCheck size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>课程验收</strong>
        <Button variant="secondary" onClick={() => expand(allOpen ? [] : keys)}>
          {allOpen ? '收起全部' : '展开全部'}
        </Button>
      </div>
      <Collapse
        aria-label="验收清单"
        value={opened}
        onChange={expand}
        items={groups.map(({ value, title, tasks }) => {
          const count = tasks.filter((task) => checked.includes(task)).length
          return {
            value,
            title: (
              <span style={row}>
                {title}
                <Badge tone={count === tasks.length ? 'success' : 'neutral'}>
                  {count} / {tasks.length}
                </Badge>
              </span>
            ),
            content: (
              <div style={{ display: 'grid', gap: 4 }}>
                {tasks.map((task) => {
                  const active = checked.includes(task)
                  return (
                    <label
                      key={task}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        minHeight: 30,
                        cursor: done ? 'default' : 'pointer',
                        color: active ? 'var(--yuani-muted)' : 'inherit',
                      }}
                    >
                      <Checkbox
                        disabled={done}
                        checked={active}
                        onChange={() =>
                          update(active ? checked.filter((item) => item !== task) : [...checked, task])
                        }
                      />
                      <span style={{ textDecoration: active ? 'line-through' : 'none' }}>{task}</span>
                    </label>
                  )
                })}
              </div>
            ),
          }
        })}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span
          role="status"
          style={{ ...row, fontSize: 13, color: done ? 'var(--yuani-success-text)' : 'var(--yuani-muted)' }}
        >
          {done ? (
            <>
              <CircleCheck size={16} aria-hidden />
              验收通过
            </>
          ) : (
            '已检查 ' + checked.length + ' / ' + total
          )}
        </span>
        <Button
          variant={done ? 'secondary' : 'primary'}
          disabled={checked.length !== total}
          onClick={() => {
            if (done) update(initial)
            expand(done ? keys : [])
            finish(!done)
          }}
        >
          {done ? '重新演示' : '确认验收'}
        </Button>
      </div>
    </Card>
  )
}
