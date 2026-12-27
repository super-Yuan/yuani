import { useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Toast } from '../../lib/Primitives.tsx'

const books = ['如何设计清晰的空状态', '让动效传达操作结果', '实用的键盘导航清单']
export default function UndoToast() {
  const [removed, setRemoved] = useState<number[]>([])
  const [open, show] = useState(false)
  const [notice, renew] = useState(0)
  function undo() {
    setRemoved(removed.slice(0, -1))
    show(false)
  }
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Bookmark size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>稍后阅读</strong>
        <Badge>{books.length - removed.length} 篇</Badge>
      </div>
      {books.map(
        (name, i) =>
          !removed.includes(i) && (
            <div
              key={name}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
            >
              {name}
              <Button
                aria-label={'移除' + name}
                style={{ padding: '0 9px', flexShrink: 0 }}
                variant="secondary"
                onClick={() => {
                  setRemoved([...removed, i])
                  renew(notice + 1)
                  show(true)
                }}
              >
                <Trash2 size={16} aria-hidden />
              </Button>
            </div>
          ),
      )}
      {books.length === removed.length && <span style={{ color: 'var(--yuani-muted)' }}>阅读清单为空</span>}
      <div
        style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 14,
        }}
      >
        <small style={{ color: 'var(--yuani-muted)' }}>已移除 {removed.length} 篇</small>
        <Button variant="secondary" disabled={!removed.length} onClick={undo}>
          恢复上一篇
        </Button>
      </div>
      <Toast
        key={notice}
        open={open}
        onOpenChange={show}
        tone="success"
        duration={6000}
        action={{ label: '撤销', onClick: undo }}
      >
        已移出阅读清单
      </Toast>
    </Card>
  )
}
