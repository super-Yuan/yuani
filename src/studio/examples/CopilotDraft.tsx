import { useState } from 'react'
import { Copilot, Button, Card, Input } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
export default function CopilotDraft() {
  const [open, toggle] = useState(false)
  const [copy, save] = useState('展厅周一闭馆，其余日期开放。')
  const [draft, edit] = useState(copy)
  return (
    <Copilot
      title="公告助手"
      mode="floating"
      open={open}
      onOpenChange={toggle}
      main={
        <Card style={frame}>
          <strong>参观须知</strong>
          <div role="status">{copy}</div>
          <div style={row}>
            <Button onClick={() => toggle(true)}>编辑公告</Button>
            {draft !== copy && <small>有未应用的修改</small>}
          </div>
        </Card>
      }
      aside={<Input mode="textarea" aria-label="公告草稿" value={draft} onChange={edit} />}
      footer={
        <div style={row}>
          <Button
            disabled={!draft.trim() || draft === copy}
            onClick={() => {
              save(draft)
              toggle(false)
            }}
          >
            应用草稿
          </Button>
          <Button variant="secondary" onClick={() => edit(copy)}>
            恢复原文
          </Button>
        </div>
      }
    />
  )
}
