import { useRef, useState } from 'react'
import { Newspaper, Plus, Undo2 } from 'lucide-react'
import { Button, Card, Input, Kanban } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const columns = [
  { id: 'new', title: '备选', color: 'var(--yuani-chart-3)' },
  { id: 'doing', title: '采写' },
  { id: 'done', title: '定稿', color: 'var(--yuani-success)' },
]
const pitches = [
  { id: 'a', title: '山里的夜校', column: 'new', author: '孟夏' },
  { id: 'b', title: '老街新店', column: 'new', author: '安之' },
  { id: 'c', title: '修表人的一天', column: 'doing', author: '方舟' },
  { id: 'd', title: '回到渡口', column: 'done', author: '阿言' },
]

export default function PitchBoard() {
  const [cards, update] = useState(pitches)
  const [last, remember] = useState<typeof pitches>()
  const [title, edit] = useState('')
  const [message, announce] = useState('将卡片拖到对应栏目，调整采写顺序。')
  const count = useRef(0)
  function change(next: typeof pitches, message: string) {
    remember(cards)
    update(next)
    announce(message)
  }
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <Newspaper size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>街巷周刊 · 选题会</strong>
        <Button
          variant="secondary"
          disabled={!last}
          onClick={() => {
            if (!last) return
            update(last)
            remember(undefined)
            announce('已撤销上次调整')
          }}
        >
          <Undo2 size={15} aria-hidden />
          撤销
        </Button>
      </div>
      <form
        style={row}
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim()) return
          const item = { id: String(++count.current), title: title.trim(), author: '我', column: 'new' }
          change([item, ...cards], '已添加「' + item.title + '」')
          edit('')
        }}
      >
        <Input
          style={{ flex: '1 1 116px' }}
          placeholder="输入选题名称"
          aria-label="新选题"
          maxLength={32}
          value={title}
          onChange={(e) => edit(e.currentTarget.value)}
        />
        <Button type="submit" disabled={!title.trim()}>
          <Plus size={15} aria-hidden />
          添加
        </Button>
      </form>
      <Kanban
        aria-label="选题进度"
        columns={columns}
        cards={cards}
        onChange={(next, moved) =>
          change(next, '「' + moved.title + '」已移至' + columns.find((c) => c.id === moved.column)?.title)
        }
        renderCard={(item) => (
          <div style={{ display: 'grid', gap: 8 }}>
            <strong>{item.title}</strong>
            <span style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>{item.author}</span>
          </div>
        )}
      />
      <small role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        {message}
      </small>
    </Card>
  )
}
