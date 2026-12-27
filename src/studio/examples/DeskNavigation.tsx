import { useState } from 'react'
import { CheckCheck, ClipboardList } from 'lucide-react'
import { Badge, Button, Card, Checkbox, NavigationMenu } from '../../lib/Primitives.tsx'

const tasks = ['整理访谈录音', '补充调研样本', '同步本周简报']
const items = ['全部', '待办', '完成'].map((label) => ({ value: label, label }))

export default function DeskNavigation() {
  const [view, choose] = useState('全部')
  const [done, mark] = useState([tasks[2]])
  const visible = tasks.filter((name) => view === '全部' || (view === '完成') === done.includes(name))
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .desk-task{animation:desk-task-in .28s var(--yuani-ease-out);transition:color .18s}
    @keyframes desk-task-in{from{opacity:.3;translate:0 5px}}
   }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <ClipboardList size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>任务中心</strong>
        <Badge tone={done.length === tasks.length ? 'success' : 'primary'} role="status">
          已完成 {done.length} / {tasks.length}
        </Badge>
      </div>
      <NavigationMenu aria-label="任务视图" items={items} value={view} onChange={choose} />
      <div
        key={view}
        style={{ minHeight: 130, display: 'grid', alignContent: visible.length ? 'start' : 'center', gap: 8 }}
      >
        {visible.map((name) => {
          const checked = done.includes(name)
          return (
            <label
              key={name}
              className="desk-task"
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'var(--yuani-canvas)',
                padding: '10px 12px',
                borderRadius: 8,
                color: checked ? 'var(--yuani-muted)' : 'var(--yuani-text)',
              }}
            >
              <Checkbox
                checked={checked}
                onChange={() => mark(checked ? done.filter((t) => t !== name) : [...done, name])}
              />
              <span style={{ textDecoration: checked ? 'line-through' : undefined }}>{name}</span>
            </label>
          )
        })}
        {!visible.length && (
          <div
            className="desk-task"
            style={{
              display: 'grid',
              justifyItems: 'center',
              gap: 10,
              fontSize: 13,
              color: 'var(--yuani-muted)',
            }}
          >
            <CheckCheck size={23} color="var(--yuani-primary)" aria-hidden />
            {view === '待办' ? '所有任务都已完成' : '还没有完成的任务'}
            <Button variant="secondary" onClick={() => choose('全部')}>
              查看全部
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
