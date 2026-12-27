import { useState } from 'react'
import { Dialog, Button, Card, Input } from '../../lib/Primitives.tsx'

export default function ReviewWindow() {
  const [open, show] = useState(false)
  const [title, edit] = useState('秋季发布会')
  const [saved, save] = useState(title)
  const [warn, ask] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <strong>{saved}</strong>
      <span>拖动标题栏或右下角调整窗口，修改名称后按 Esc 试试。</span>
      <Button onClick={() => show(true)}>编辑项目</Button>
      <Dialog
        open={open}
        onOpenChange={show}
        title="项目设置"
        description="修改名称后请先保存或放弃修改。"
        draggable
        resizable
        maximizable
        beforeClose={() => {
          ask(title !== saved)
          return title === saved
        }}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                edit(saved)
                ask(false)
                show(false)
              }}
            >
              放弃修改
            </Button>
            <Button
              disabled={!title.trim()}
              onClick={() => {
                edit(title.trim())
                save(title.trim())
                ask(false)
                show(false)
              }}
            >
              保存
            </Button>
          </>
        }
      >
        <label style={{ display: 'grid', gap: 8 }}>
          项目名称
          <Input
            value={title}
            onChange={(e) => {
              edit(e.currentTarget.value)
              ask(false)
            }}
          />
        </label>
        {warn && (
          <p role="alert" style={{ color: 'var(--yuani-danger)' }}>
            尚有未保存的修改，请选择保存或放弃。
          </p>
        )}
      </Dialog>
    </Card>
  )
}
