import { useState } from 'react'
import { Folder, Folders, Plus, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Empty, Input } from '../../lib/Primitives.tsx'

export default function ProjectEmpty() {
  const [creating, open] = useState(false)
  const [draft, edit] = useState('')
  const [name, save] = useState('')
  const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .new-project-state{animation:project-in var(--yuani-duration-slow) var(--yuani-ease-out)}
    @keyframes project-in{from{opacity:.25;translate:0 4px}}
   }
  `}</style>
      <div style={row}>
        <Folders size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>我的项目</strong>
        <Badge tone="primary">{name ? 1 : 0} 个项目</Badge>
      </div>
      {creating ? (
        <form
          className="new-project-state"
          style={{ display: 'grid', gap: 20, paddingBlock: 12 }}
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            save(draft.trim())
            open(false)
          }}
        >
          <label className="yuani-field">
            项目名称
            <Input
              value={draft}
              onChange={(e) => edit(e.target.value)}
              placeholder="例如，城市观察日记"
              autoFocus
              required
              maxLength={30}
            />
          </label>
          <div style={{ ...row, justifyContent: 'flex-end' }}>
            <Button
              variant="secondary"
              onClick={() => {
                open(false)
                edit('')
              }}
            >
              取消
            </Button>
            <Button type="submit" disabled={!draft.trim()}>
              创建项目
            </Button>
          </div>
        </form>
      ) : name ? (
        <div style={{ display: 'grid', gap: 16 }} className="new-project-state">
          <div
            role="status"
            style={{ ...row, background: 'var(--yuani-canvas)', padding: 16, borderRadius: 10 }}
          >
            <Folder size={24} color="var(--yuani-primary)" aria-hidden />
            <strong style={{ overflowWrap: 'anywhere', marginRight: 'auto' }}>{name}</strong>
            <Badge tone="success">已创建</Badge>
          </div>
          <Button
            variant="secondary"
            style={{ justifySelf: 'end' }}
            onClick={() => {
              save('')
              edit('')
            }}
          >
            <Undo2 size={16} aria-hidden />
            撤销创建
          </Button>
        </div>
      ) : (
        <Empty
          title="还没有项目"
          description="创建第一个项目，集中整理文稿和图片。"
          action={
            <Button onClick={() => open(true)}>
              <Plus size={16} aria-hidden />
              新建项目
            </Button>
          }
        />
      )}
    </Card>
  )
}
