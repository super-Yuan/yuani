import { useState, useEffect } from 'react'
import { Cloud, CloudOff, RefreshCw, NotebookPen } from 'lucide-react'
import { Badge, Button, Card, Notification } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

export default function SyncNotice() {
  const [phase, set] = useState<'saved' | 'failed' | 'retry'>('saved')
  const [open, show] = useState(false)
  const failed = phase === 'failed'
  useEffect(() => {
    if (phase !== 'retry') return
    const id = window.setTimeout(() => {
      set('saved')
      show(true)
    }, 950)
    return () => window.clearTimeout(id)
  }, [phase])
  return (
    <Card style={stack}>
      <div style={row}>
        <NotebookPen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>山间手记</strong>
        <Badge role="status" tone={failed ? 'warning' : phase === 'retry' ? 'primary' : 'success'}>
          {failed ? '仅本地' : phase === 'saved' ? '已同步' : '正在重试'}
        </Badge>
      </div>
      <div style={{ ...stack, gap: 12, padding: 18, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>在林间醒来</div>
        <div style={{ color: 'var(--yuani-muted)', lineHeight: 1.8, fontSize: 13 }}>
          清晨的雾还停在山腰。沿着溪流往上走，听见第一声鸟鸣。
        </div>
        <div style={{ ...row, fontSize: 12, color: 'var(--yuani-muted)' }}>
          {failed ? <CloudOff size={16} /> : <Cloud size={16} />}本地演示 · 不会上传内容
        </div>
      </div>
      <Button
        disabled={phase === 'retry' || (failed && open)}
        onClick={() => {
          set('failed')
          show(true)
        }}
      >
        <RefreshCw size={15} aria-hidden />
        {failed ? '查看同步错误' : phase === 'retry' ? '正在重试' : '模拟同步失败'}
      </Button>
      <Notification
        placement="bottom-right"
        open={open}
        onOpenChange={show}
        tone={failed ? 'danger' : 'success'}
        title={failed ? '同步失败' : '已恢复同步'}
        duration={failed ? 0 : 3200}
        action={failed ? { label: '重试同步', onClick: () => set('retry') } : undefined}
      >
        {failed ? '连接中断，文稿已保存在本地。' : '「在林间醒来」已更新到最新版本。'}
      </Notification>
    </Card>
  )
}
