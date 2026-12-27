import { useState } from 'react'
import { HardDrive, Trash2, RotateCcw } from 'lucide-react'
import { Alert, Button, Card, Badge, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function StorageAlert() {
  const [clean, set] = useState(false)
  const used = clean ? 64 : 94
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <HardDrive size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>素材空间</strong>
        <Badge tone={clean ? 'success' : 'warning'}>{clean ? '容量充足' : '即将用满'}</Badge>
      </div>
      <div style={{ ...stack, gap: 10 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>{used} GB / 100 GB</strong>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>剩余 {100 - used} GB</span>
        </div>
        <Progress value={used} tone={clean ? 'success' : 'warning'} showLabel={false} aria-label="已用空间" />
        <div style={{ ...row, justifyContent: 'space-between', fontSize: 13, color: 'var(--yuani-muted)' }}>
          <span>原片与文稿　64 GB</span>
          <span>缓存　{clean ? 0 : 30} GB</span>
        </div>
      </div>
      <Alert
        tone={clean ? 'success' : 'warning'}
        title={clean ? '已释放 30 GB' : '剩余空间不足 10%'}
        action={
          <Button variant="secondary" onClick={() => set(!clean)}>
            {clean ? <RotateCcw size={15} aria-hidden /> : <Trash2 size={15} aria-hidden />}
            {clean ? '还原示例' : '模拟清理'}
          </Button>
        }
      >
        {clean ? '原片与文稿均已保留。' : '清理预览缓存可以腾出 30 GB，仅影响示例数据。'}
      </Alert>
    </Card>
  )
}
