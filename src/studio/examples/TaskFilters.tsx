import { useRef, useState } from 'react'
import { CalendarCheck, ListChecks } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

const tones = { 全部: 'primary', 待办: 'warning', 进行中: 'info', 完成: 'success', 逾期: 'danger' } as const
type Filter = keyof typeof tones
const tasks = [
  { title: '整理访谈提纲', owner: '陈妍', status: '待办' },
  { title: '验证搜索原型', owner: '林凯', status: '进行中' },
  { title: '补齐无障碍说明', owner: '何宁', status: '完成' },
] as const
const matching = (filter: Filter) => tasks.filter((task) => filter === '全部' || task.status === filter)

export default function TaskFilters() {
  const [filter, setFilter] = useState<Filter>('全部')
  const showAll = useRef<HTMLButtonElement>(null)
  const visible = matching(filter)

  return (
    <Card className="tasks-example">
      <style>{`
        .tasks-example { width: 100%; }
        .tasks-example strong { display: flex; align-items: center; gap: 8px; font-size: var(--yuani-text-lg); }
        .tasks-example [role="group"] { display: flex; flex-wrap: wrap; gap: 4px; margin: 16px 0; }
        .tasks-example [aria-pressed] { flex: auto; gap: 4px; padding: 4px; white-space: nowrap;
          border-color: transparent; font-size: var(--yuani-text-sm); }
        .tasks-example [aria-pressed="true"] { background: var(--yuani-primary-soft); color: var(--yuani-primary); }
        .tasks-example [aria-pressed] span { display: grid; place-items: center; min-width: 20px;
          min-height: 20px; padding: 0 4px; border-radius: 10px; }
        .tasks-example [aria-pressed="true"] span { background: var(--yuani-primary); color: var(--yuani-on-primary); }
        .tasks-example ul { min-height: 144px; margin: 0; padding: 0; }
        .tasks-example li { display: flex; align-items: center; gap: 8px; min-height: 48px;
          box-sizing: border-box; border-top: 1px solid var(--yuani-border); }
        .tasks-example small { margin-left: auto; font-size: var(--yuani-text-xs); color: var(--yuani-muted); }
        .tasks-example .tasks-empty { display: grid; place-items: center; align-content: center;
          gap: 8px; min-height: 144px; color: var(--yuani-muted); }
        @media (prefers-reduced-motion: no-preference) {
          .tasks-example [aria-live] > * { animation: tasks-show var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes tasks-show { from { opacity: 0; transform: translateY(4px); } }
        }
      `}</style>
      <strong>
        <ListChecks size={19} color="var(--yuani-primary)" aria-hidden />
        本周任务
      </strong>
      <div role="group" aria-label="按状态筛选">
        {(Object.keys(tones) as Filter[]).map((label) => (
          <Button
            key={label}
            ref={label === '全部' ? showAll : undefined}
            variant="secondary"
            aria-pressed={filter === label}
            onClick={() => setFilter(label)}
          >
            {label} <Badge>{matching(label).length}</Badge>
          </Button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {visible.length ? (
          <ul key={filter}>
            {visible.map((task) => (
              <li key={task.title}>
                {task.title}
                <small>{task.owner}</small>
                <Badge tone={tones[task.status]}>{task.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <div className="tasks-empty">
            <CalendarCheck size={24} aria-hidden />
            没有逾期的任务
            <Button
              variant="secondary"
              onClick={() => {
                setFilter('全部')
                showAll.current?.focus()
              }}
            >
              查看全部
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
