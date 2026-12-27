import { useState, useRef } from 'react'
import { NotebookPen, Plus } from 'lucide-react'
import { Badge, Button, Card, FloatButton, Input } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const initial = ['在天台办一场日落音乐会', '用一卷胶片记录春天']
const paper = ['#fff1c6', '#deeaff', '#d6f4e5', '#ffe6dd']
export default function NotesFloat() {
  const [notes, save] = useState(initial)
  const [draft, write] = useState('')
  const [editing, edit] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  function close() {
    write('')
    edit(false)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
     .note-paper{animation:note-drop var(--yuani-duration-slow) cubic-bezier(.24,.86,.38,1.16)}
     @keyframes note-drop{from{opacity:0;translate:0 -10px;rotate:-2deg}}
   }`}</style>
      <div style={row}>
        <NotebookPen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>灵感便签</strong>
        <Badge role="status" tone="primary">
          {notes.length} 张
        </Badge>
      </div>
      <div style={{ position: 'relative', borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        {editing ? (
          <form
            className="note-paper"
            style={{ ...stack, padding: 14 }}
            onSubmit={(e) => {
              e.preventDefault()
              if (!draft.trim()) return
              save([draft.trim(), ...notes])
              close()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                close()
              }
            }}
          >
            <label className="yuani-field">
              便签内容
              <Input
                mode="textarea"
                aria-label="便签内容"
                placeholder="记录一件想做的事"
                autoFocus
                rows={4}
                maxLength={50}
                showCount
                value={draft}
                onChange={write}
              />
            </label>
            <div style={{ ...row, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={close}>
                取消
              </Button>
              <Button type="submit" disabled={!draft.trim()}>
                添加便签
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div
              role="region"
              aria-label="便签列表"
              tabIndex={0}
              style={{
                ...stack,
                gap: 12,
                maxHeight: 282,
                minHeight: 224,
                overflow: 'auto',
                overscrollBehavior: 'contain',
                scrollbarWidth: 'thin',
                padding: '14px 14px 74px',
                outlineColor: 'var(--yuani-primary)',
                boxSizing: 'border-box',
                alignContent: 'start',
                borderRadius: 12,
              }}
            >
              {notes.map((note, i) => {
                const serial = notes.length - i
                return (
                  <div
                    key={serial}
                    className="note-paper"
                    style={{
                      ...stack,
                      padding: '12px 14px',
                      borderRadius: '4px 10px 10px',
                      gap: 6,
                      background: paper[(serial - 1) % paper.length],
                      color: '#253554',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <strong style={{ ...muted, color: 'inherit' }}>
                      灵感 {String(serial).padStart(2, '0')}
                    </strong>
                    {note}
                  </div>
                )
              })}
            </div>
            <FloatButton
              position="absolute"
              label="新建便签"
              ref={trigger}
              extended
              icon={<Plus size={18} />}
              onClick={() => edit(true)}
            />
          </>
        )}
      </div>
      <span style={muted}>便签仅保留在本次预览中。</span>
    </Card>
  )
}
