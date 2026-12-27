import { useRef, useState } from 'react'
import { Cable, ShieldAlert, Unplug, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Dialog } from '../../lib/Primitives.tsx'

export default function ConfirmDialog() {
  const [open, setOpen] = useState(false)
  const [removed, remove] = useState(false)
  const cancel = useRef<HTMLButtonElement>(null)
  const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <div style={row}>
        <Cable
          aria-hidden
          size={21}
          style={{
            boxSizing: 'content-box',
            padding: 10,
            background: 'var(--yuani-primary-soft)',
            color: 'var(--yuani-primary)',
            borderRadius: 10,
          }}
        />
        <div style={{ marginRight: 'auto' }}>
          <strong style={{ fontSize: 16 }}>设计资源同步</strong>
          <div style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>共享文件夹 · 品牌素材</div>
        </div>
        <Badge tone={removed ? 'neutral' : 'success'} role="status">
          {removed ? '已移除' : '已连接'}
        </Badge>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          已同步文件 <strong>128 份</strong>
        </div>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          自动同步 <span>{removed ? '已停止' : '每 30 分钟'}</span>
        </div>
      </div>
      <div
        style={{ ...row, justifyContent: 'end', borderTop: '1px solid var(--yuani-border)', paddingTop: 16 }}
      >
        <Button
          variant={removed ? 'secondary' : 'danger'}
          aria-haspopup={removed ? undefined : 'dialog'}
          onClick={() => (removed ? remove(false) : setOpen(true))}
        >
          {removed ? (
            <>
              <Undo2 size={15} aria-hidden />
              撤销移除
            </>
          ) : (
            <>
              <Unplug size={15} aria-hidden />
              移除连接
            </>
          )}
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="移除同步连接？"
        closeOnBackdrop={false}
        initialFocus={cancel}
        footer={
          <>
            <Button ref={cancel} variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                remove(true)
                setOpen(false)
              }}
            >
              确认移除
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', gap: 12, lineHeight: 1.8 }}>
          <ShieldAlert aria-hidden size={22} color="var(--yuani-danger-text)" style={{ flex: 'none' }} />
          品牌素材将停止自动同步。已同步的 128 份文件会保留，你可以在卡片上撤销此操作。
        </div>
      </Dialog>
    </Card>
  )
}
