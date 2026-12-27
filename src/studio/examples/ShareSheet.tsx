import { useState } from 'react'
import { Button, Card, Dialog } from '../../lib/Primitives.tsx'

export default function ShareSheet() {
  const [open, show] = useState(false)
  const [access, change] = useState('仅自己')
  return (
    <Card style={{ display: 'grid', gap: 12 }}>
      <strong>产品路线图 · 访问权限</strong>
      <span role="status">当前可见范围为{access}</span>
      <Button onClick={() => show(true)}>修改可见范围</Button>
      <Dialog
        mode="drawer"
        side="bottom"
        title="文档可见范围"
        description="已选中的范围无需重复设置。"
        open={open}
        onOpenChange={show}
        actions={['团队成员', '项目成员', '仅自己'].map((label) => ({
          label,
          disabled: access === label,
          onSelect: () => change(label),
        }))}
      />
    </Card>
  )
}
