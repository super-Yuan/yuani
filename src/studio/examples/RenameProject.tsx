import { useState } from 'react'
import { FolderPen, Undo2 } from 'lucide-react'
import { Card, InlineEdit, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const original = '青石巷影像档案'
export default function RenameProject() {
  const [title, set] = useState(original)
  const [previous, remember] = useState('')
  return (
    <Card style={stack}>
      <div style={row}>
        <FolderPen size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>项目资料</strong>
        <Button
          variant="secondary"
          disabled={!previous}
          onClick={() => {
            set(previous)
            remember('')
          }}
        >
          <Undo2 size={15} aria-hidden />
          撤销重命名
        </Button>
      </div>
      <div
        style={{ ...stack, background: 'var(--yuani-canvas)', padding: 16, borderRadius: 12, gap: 8 }}
      >
        <small style={{ color: 'var(--yuani-muted)' }}>项目名称</small>
        <InlineEdit
          aria-label="项目名称"
          style={{ fontSize: 18, fontWeight: 600 }}
          value={title}
          required
          maxLength={28}
          onChange={(next) => {
            remember(title)
            set(next)
          }}
        />
      </div>
      <div style={{ fontSize: 13, overflowWrap: 'anywhere' }} role="status">
        工作区 / 摄影 / {title}
      </div>
      {previous && (
        <small style={{ color: 'var(--yuani-muted)', overflowWrap: 'anywhere' }}>
          上次命名 · {previous}
        </small>
      )}
    </Card>
  )
}
