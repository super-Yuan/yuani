import { useRef, useState } from 'react'
import { Archive, Check, Circle, CircleCheck, Copy, Ellipsis, ListTodo, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Dropdown } from '../../lib/Primitives.tsx'

const initial = [
  { name: '整理访谈记录', due: '今天', done: false },
  { name: '绘制体验地图', due: '周四', done: false },
  { name: '确认调研范围', due: '周一', done: true },
]

export default function TaskDropdown() {
  const [tasks, setTasks] = useState(initial)
  const [archived, archive] = useState<string[]>([])
  const undo = useRef<HTMLButtonElement>(null)
  const rows = tasks.filter((task) => !archived.includes(task.name))
  const row = { display: 'flex', alignItems: 'center', gap: 10 } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .task-menu-row,.task-menu-check{animation:task-menu-in var(--yuani-duration-slow) var(--yuani-ease-out)}
        @keyframes task-menu-in{from{opacity:.2;translate:0 4px}}
      }
    `}</style>
      <div style={row}>
        <ListTodo size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>本周任务</strong>
        <Badge tone="primary" role="status">
          已完成 {rows.filter((t) => t.done).length} / {rows.length}
        </Badge>
      </div>
      {rows.map((task) => {
        const { name, done } = task
        const copy = name + ' · 副本'
        const Mark = done ? CircleCheck : Circle
        return (
          <div key={name} style={row} className="task-menu-row">
            <Mark
              key={String(done)}
              className="task-menu-check"
              size={18}
              aria-label={done ? '已完成' : '待处理'}
              style={{ flexShrink: 0 }}
              color={done ? 'var(--yuani-success-text)' : 'var(--yuani-control-border)'}
            />
            <span
              style={{
                marginRight: 'auto',
                color: done ? 'var(--yuani-muted)' : undefined,
                textDecoration: done ? 'line-through' : undefined,
              }}
            >
              {name}
            </span>
            <span style={{ fontSize: 12, color: 'var(--yuani-muted)', whiteSpace: 'nowrap' }}>
              {task.due}
            </span>
            <Dropdown
              items={[
                {
                  value: 'toggle',
                  label: done ? '重新打开' : '标记完成',
                  icon: done ? <RotateCcw size={16} /> : <Check size={16} />,
                },
                {
                  value: 'copy',
                  label: '复制任务',
                  icon: <Copy size={16} />,
                  disabled: name.endsWith(' · 副本') || tasks.some((t) => t.name === copy),
                },
                {
                  value: 'archive',
                  label: '归档任务',
                  icon: <Archive size={16} />,
                  divider: true,
                  danger: true,
                },
              ]}
              onSelect={(action) => {
                if (action === 'toggle') setTasks(tasks.map((t) => (t === task ? { ...t, done: !done } : t)))
                if (action === 'copy')
                  setTasks(tasks.flatMap((t) => (t === task ? [t, { ...t, name: copy, done: false }] : [t])))
                if (action === 'archive') {
                  archive([...archived, name])
                  queueMicrotask(() => undo.current?.focus({ preventScroll: true }))
                }
              }}
            >
              <Button variant="secondary" aria-label={name + '的操作'} style={{ padding: 8, minWidth: 36 }}>
                <Ellipsis size={17} aria-hidden />
              </Button>
            </Dropdown>
          </div>
        )
      })}
      {!rows.length && <span style={{ color: 'var(--yuani-muted)' }}>本周任务均已归档</span>}
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
        }}
      >
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          已归档 {archived.length} 项
        </span>
        <Button
          variant="secondary"
          ref={undo}
          disabled={!archived.length}
          onClick={() => archive(archived.slice(0, -1))}
        >
          <RotateCcw size={15} aria-hidden />
          撤销归档
        </Button>
      </div>
    </Card>
  )
}
