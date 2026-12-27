import { useState } from 'react'
import { PencilLine, Send } from 'lucide-react'
import { Card, Result, Descriptions, Button, Input, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function PublishResult() {
  const [title, save] = useState('城市里的候鸟')
  const [draft, type] = useState(title)
  const [editing, edit] = useState(false)
  const [revision, revise] = useState(1)
  return (
    <Card>
      {editing ? (
        <form
          style={stack}
          onSubmit={(event) => {
            event.preventDefault()
            if (!draft.trim()) return
            save(draft.trim())
            revise(revision + 1)
            edit(false)
          }}
        >
          <div style={row}>
            <PencilLine size={18} color="var(--yuani-primary)" aria-hidden />
            <strong>修改稿件</strong>
          </div>
          <label className="yuani-field">
            作品标题
            <Input value={draft} onChange={(e) => type(e.currentTarget.value)} maxLength={36} autoFocus />
          </label>
          <div style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
            仅在本地模拟交稿，原有回执将被更新。
          </div>
          <div style={row}>
            <Button variant="secondary" onClick={() => edit(false)}>
              取消
            </Button>
            <Button type="submit" disabled={!draft.trim() || draft.trim() === title} style={{ flex: 1 }}>
              <Send size={15} aria-hidden />
              重新提交
            </Button>
          </div>
        </form>
      ) : (
        <Result
          title="稿件已提交"
          description="编辑部收到你的作品后，状态会更新为审阅中。"
          action={
            <Button
              onClick={() => {
                type(title)
                edit(true)
              }}
            >
              <PencilLine size={16} aria-hidden />
              修改稿件
            </Button>
          }
        >
          <Descriptions
            columns={1}
            bordered
            items={[
              { label: '作品标题', value: title },
              { label: '模拟回执', value: 'ED-0248 · v' + revision },
              { label: '当前状态', value: <Badge tone="primary">等待审阅</Badge> },
            ]}
          />
        </Result>
      )}
    </Card>
  )
}
