import { useState, useRef } from 'react'
import { Archive, Plus, ListChecks } from 'lucide-react'
import { Card, Input, Checkbox, Button, Tour, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const initial = [
  { id: 0, name: '整理手绘草图', done: true },
  { id: 1, name: '选择封面字体', done: false },
  { id: 2, name: '导出印刷文件', done: false },
]
export default function DeskTour() {
  const [open, show] = useState(false),
    [learned, finish] = useState(false)
  const [name, type] = useState(''),
    [tasks, update] = useState(initial),
    [history, store] = useState<typeof initial>([])
  const sequence = useRef(initial.length)
  const entry = useRef<HTMLFormElement>(null),
    list = useRef<HTMLDivElement>(null),
    archive = useRef<HTMLButtonElement>(null)
  const done = tasks.filter((t) => t.done)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .focus-task{animation:focus-appear .32s var(--yuani-ease-out)}
 .focus-task>span{transition:color var(--yuani-duration-base)}
 @keyframes focus-appear{from{translate:0 -5px;opacity:0}}
 }`}</style>
      <div style={row}>
        <ListChecks size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>专注清单</strong>
        <Button variant="secondary" onClick={() => show(true)}>
          {learned ? '重温引导' : '新手引导'}
        </Button>
      </div>
      <form
        ref={entry}
        style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0,1fr) auto' }}
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          const task = { id: sequence.current++, name: name.trim(), done: false }
          update([task, ...tasks])
          type('')
        }}
      >
        <Input
          aria-label="新任务"
          placeholder="写下新任务"
          value={name}
          maxLength={48}
          onChange={(e) => type(e.currentTarget.value)}
        />
        <Button type="submit" aria-label="添加任务" disabled={!name.trim()}>
          <Plus size={17} aria-hidden />
        </Button>
      </form>
      <div
        ref={list}
        style={{ ...stack, borderRadius: 12, gap: 12, background: 'var(--yuani-canvas)', padding: 14 }}
      >
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>画册设计</strong>
          <Badge tone="primary">
            {done.length} / {tasks.length} 完成
          </Badge>
        </div>
        {tasks.map((task) => (
          <label
            key={task.id}
            className="focus-task"
            style={{ ...row, flexWrap: 'nowrap', cursor: 'pointer' }}
          >
            <Checkbox
              checked={task.done}
              onChange={() => update(tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))}
            />
            <span
              style={{
                overflowWrap: 'anywhere',
                textDecoration: task.done ? 'line-through' : undefined,
                color: task.done ? 'var(--yuani-muted)' : 'var(--yuani-text)',
              }}
            >
              {task.name}
            </span>
          </label>
        ))}
        {!tasks.length && <span role="status">清单已清空，可以添加新任务。</span>}
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        {history.length ? (
          <Button
            variant="secondary"
            onClick={() => {
              update([...tasks, ...history])
              store([])
            }}
          >
            恢复 {history.length} 项
          </Button>
        ) : (
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>仅本页保存</span>
        )}
        <Button
          ref={archive}
          disabled={!done.length}
          onClick={() => {
            store([...history, ...done])
            update(tasks.filter((t) => !t.done))
          }}
        >
          <Archive size={15} aria-hidden />
          归档已完成
        </Button>
      </div>
      <Tour
        open={open}
        onOpenChange={show}
        onFinish={() => finish(true)}
        steps={[
          {
            target: entry,
            title: '记下要做的事',
            description: '输入一件小事，按回车或点加号，任务就会排在清单顶部。',
          },
          {
            target: list,
            title: '跟踪进展',
            description: '勾选项目即可标记完成，右上角会更新计数。再点一次可撤销。',
          },
          {
            target: archive,
            title: '收好完成的任务',
            description: '归档后，未完成的任务仍会留在清单上。可以点恢复找回已归档的项目。',
            placement: 'top',
          },
        ]}
      />
    </Card>
  )
}
