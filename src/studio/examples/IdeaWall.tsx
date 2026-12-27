import { useState, useRef } from 'react'
import { StickyNote, Plus, X, RotateCcw } from 'lucide-react'
import { Masonry, Card, Button, Input } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const notes = [
  '做一套能听到雨声的明信片',
  '把旧车票做成书签',
  '周末去河边捡一块圆石头，给它画上窗户和门',
  '给朋友寄一包春天的种子',
].map((text, id) => ({ text, id }))
const papers = ['#fcf1ba', '#dae9fe', '#fbe2d8', '#ddf2e4', '#ede6fc']
export default function IdeaWall() {
  const [items, setItems] = useState(notes)
  const next = useRef(notes.length)
  const [draft, write] = useState('')
  return (
    <Card style={stack}>
      <div style={row}>
        <StickyNote size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>灵感便笺 · {items.length}</strong>
        <Button
          variant="secondary"
          onClick={() => {
            setItems(notes)
            write('')
          }}
        >
          <RotateCcw size={14} aria-hidden />
          还原
        </Button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim()) {
            setItems([{ text: draft.trim(), id: next.current++ }, ...items])
            write('')
          }
        }}
      >
        <Input mode="group" aria-label="添加便笺">
          <Input
            aria-label="新便笺"
            placeholder="记下刚才的想法"
            maxLength={90}
            value={draft}
            onChange={(e) => write(e.currentTarget.value)}
          />
          <Button type="submit" disabled={!draft.trim()}>
            <Plus size={15} aria-hidden />
            贴上
          </Button>
        </Input>
      </form>
      <Masonry columns={2}>
        {items.map(({ id, text }) => (
          <article
            key={id}
            style={{
              ...stack,
              gap: 6,
              borderRadius: '5px 5px 18px 5px',
              boxShadow: '0 2px 4px #19223510',
              padding: '10px 13px 18px',
              background: papers[id % papers.length],
              color: '#233442',
            }}
          >
            <div style={{ ...row, justifyContent: 'space-between', gap: 3, fontSize: 12 }}>
              <strong>№ {String(id + 1).padStart(2, '0')}</strong>
              <Button
                variant="secondary"
                style={{
                  padding: 0,
                  width: 28,
                  minHeight: 28,
                  background: 'transparent',
                  borderColor: 'transparent',
                  color: 'inherit',
                }}
                aria-label={'移除便笺' + (id + 1)}
                onClick={() => setItems(items.filter((note) => note.id !== id))}
              >
                <X size={15} aria-hidden />
              </Button>
            </div>
            <span style={{ fontSize: 15, lineHeight: 1.74 }}>{text}</span>
          </article>
        ))}
      </Masonry>
      {!items.length && (
        <span role="status" style={{ justifySelf: 'center', color: 'var(--yuani-muted)' }}>
          还没有便笺，写下第一条灵感吧。
        </span>
      )}
    </Card>
  )
}
