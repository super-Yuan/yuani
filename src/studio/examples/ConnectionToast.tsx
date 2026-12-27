import { useState } from 'react'
import { Cloud, CloudOff, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, Toast } from '../../lib/Primitives.tsx'

export default function ConnectionToast() {
  const [online, connect] = useState(true)
  const [open, show] = useState(false)
  function change() {
    connect(!online)
    show(true)
  }
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            padding: 11,
            borderRadius: 12,
            color: 'var(--yuani-' + (online ? 'primary' : 'danger-text') + ')',
            background: 'var(--yuani-' + (online ? 'primary' : 'danger') + '-soft)',
          }}
        >
          {online ? <Cloud size={21} aria-hidden /> : <CloudOff size={21} aria-hidden />}
        </span>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>云端同步</strong>
        <Badge tone={online ? 'success' : 'danger'}>{online ? '已连接' : '离线'}</Badge>
      </div>
      <div style={{ padding: 16, borderRadius: 10, background: 'var(--yuani-canvas)' }}>
        <strong>项目计划.md</strong>
        <div style={{ fontSize: 13, color: 'var(--yuani-muted)', marginTop: 8 }}>
          {online ? '所有更改已同步' : '3 条修改已保存在本地，等待重新连接。'}
        </div>
      </div>
      <Button variant={online ? 'secondary' : 'primary'} onClick={change}>
        <RefreshCw size={16} aria-hidden />
        {online ? '模拟断开连接' : '重新连接'}
      </Button>
      <Toast
        key={String(online)}
        open={open}
        onOpenChange={show}
        placement="bottom"
        tone={online ? 'success' : 'danger'}
        duration={online ? 3000 : 0}
        action={online ? undefined : { label: '重试', onClick: change }}
      >
        {online ? '已重新连接，修改已同步' : '同步暂停，修改已暂存'}
      </Toast>
    </Card>
  )
}
