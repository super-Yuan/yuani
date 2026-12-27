import { useState } from 'react'
import { Cloud, Trash2, Undo2 } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

export default function UsageCard() {
  const [cleared, clear] = useState(false)
  const files = [
    { name: '视频', gb: 44, color: 'var(--yuani-chart-1)' },
    { name: '图片', gb: 26, color: 'var(--yuani-chart-2)' },
    { name: '文档', gb: 8, color: 'var(--yuani-chart-3)' },
    { name: '回收站', gb: cleared ? 0 : 16, color: 'var(--yuani-warning)' },
  ]
  const used = files.reduce((total, item) => total + item.gb, 0)
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <style>{`@media (prefers-reduced-motion: no-preference) {
      .storage-segment { transition: width var(--yuani-duration-slow) var(--yuani-ease-out) }
    }`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Cloud color="var(--yuani-primary)" size={20} />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>云端空间</strong>
        <Badge tone={used > 90 ? 'warning' : 'success'} role="status">
          {cleared ? '已释放 16 GB' : '空间将满'}
        </Badge>
      </div>
      <div>
        <strong style={{ fontSize: 28 }}>{used} GB</strong>
        <span style={{ color: 'var(--yuani-muted)' }}> / 100 GB</span>
        <div
          role="meter"
          aria-label="已用容量"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{
            display: 'flex',
            marginTop: 12,
            background: 'var(--yuani-canvas)',
            height: 12,
            borderRadius: 6,
            overflow: 'hidden',
          }}
        >
          {files.map((f) => (
            <div
              key={f.name}
              className="storage-segment"
              style={{ width: f.gb + '%', background: f.color }}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(135px,100%),1fr))',
          gap: '10px 28px',
        }}
      >
        {files.map((f) => (
          <div key={f.name} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: f.color }} />
            {f.name}
            <span style={{ marginLeft: 'auto', color: 'var(--yuani-muted)' }}>{f.gb} GB</span>
          </div>
        ))}
      </div>
      <Button variant="secondary" onClick={() => clear(!cleared)}>
        {cleared ? (
          <>
            <Undo2 size={15} />
            恢复示例数据
          </>
        ) : (
          <>
            <Trash2 size={15} />
            模拟清理回收站
          </>
        )}
      </Button>
    </Card>
  )
}
