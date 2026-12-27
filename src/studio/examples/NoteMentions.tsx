import { useState } from 'react'
import { NotebookPen, ListChecks, Pencil } from 'lucide-react'
import { Badge, Button, Card, Input, Avatar, Checkbox } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const people = ['顾言', '苏禾', '林沐'].map((value, i) => ({
  value,
  description: ['摄影', '文案', '场务'][i],
  icon: <Avatar size={28} name={value} tone={i === 2 ? 'warning' : 'primary'} />,
}))

export default function NoteMentions() {
  const [notes, edit] = useState('确认现场灯光 @林沐 \n准备拍摄设备 ')
  const [ready, build] = useState(false)
  const [done, tick] = useState<number[]>([])
  const tasks = notes
    .split('\n')
    .flatMap((line) =>
      people
        .filter((person) => line.includes('@' + person.value))
        .map((person) => ({ name: person.value, text: line.replace(/@(顾言|苏禾|林沐)/g, '').trim() })),
    )
    .filter((task) => task.text)
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .note-mentions-row{animation:note-mentions-in var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
      @keyframes note-mentions-in{from{opacity:.15;translate:-6px 0}}
    }
   `}</style>
      <div style={row}>
        <NotebookPen color="var(--yuani-primary)" size={18} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>拍摄例会</strong>
        <Badge role="status" tone={ready && done.length === tasks.length ? 'success' : 'primary'}>
          {ready ? '完成 ' + done.length + ' / ' : ''}
          {tasks.length} 项
        </Badge>
      </div>
      {ready ? (
        <div style={{ ...stack, gap: 10 }}>
          {tasks.map(({ name, text }, i) => (
            <label
              key={i}
              className="note-mentions-row"
              style={{
                ...row,
                padding: 12,
                borderRadius: 10,
                background: 'var(--yuani-canvas)',
                cursor: 'pointer',
                animationDelay: 45 * i + 'ms',
              }}
            >
              <Checkbox
                checked={done.includes(i)}
                onChange={(e) => tick(e.target.checked ? [...done, i] : done.filter((x) => x !== i))}
              />
              <span
                style={{
                  flex: '1 1 108px',
                  overflowWrap: 'anywhere',
                  textDecoration: done.includes(i) ? 'line-through' : 'none',
                  color: done.includes(i) ? 'var(--yuani-muted)' : undefined,
                }}
              >
                {text}
              </span>
              <span style={muted}>@{name}</span>
            </label>
          ))}
        </div>
      ) : (
        <div className="yuani-field">
          会议记录
          <Input
            mode="mentions"
            aria-label="会议记录"
            options={people}
            value={notes}
            onChange={edit}
            rows={4}
            placeholder="每行输入一项任务和 @负责人"
          />
          <span style={muted}>一行一项，输入 @ 指定跟进人。清单只收录有负责人和任务内容的条目。</span>
        </div>
      )}
      <Button
        disabled={!tasks.length}
        variant={ready ? 'secondary' : 'primary'}
        onClick={() => {
          build(!ready)
          tick([])
        }}
      >
        {ready ? (
          <>
            <Pencil size={16} aria-hidden />
            编辑记录
          </>
        ) : (
          <>
            <ListChecks size={16} aria-hidden />
            生成清单
          </>
        )}
      </Button>
    </Card>
  )
}
