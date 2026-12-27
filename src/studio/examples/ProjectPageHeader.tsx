import { useState } from 'react'
import { Star, Pin, Folder } from 'lucide-react'
import { PageHeader, Button, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  gap: 8,
  background: 'var(--yuani-canvas)',
  padding: 16,
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

export default function ProjectPageHeader() {
  const [detail, show] = useState(true)
  const [star, save] = useState(false)
  const [pin, stick] = useState(false)
  const [done, close] = useState(false)
  return (
    <Card style={stack}>
      {detail ? (
        <PageHeader
          headingLevel={2}
          onBack={() => show(false)}
          backLabel="返回项目列表"
          title="城市漫游指南"
          leading="内容工作室 / 专题项目"
          description="插画组 · 6 位成员"
          status={<Badge tone={done ? 'success' : 'primary'}>{done ? '已交付' : '制作中'}</Badge>}
          actions={[
            { label: done ? '重新打开' : '完成交付', primary: true, value: 'done' },
            { value: 'star', label: star ? '取消收藏' : '收藏', icon: <Star size={15} /> },
            { value: 'pin', label: pin ? '取消置顶' : '置顶', icon: <Pin size={15} /> },
          ]}
          onAction={(v) => (v === 'star' ? save(!star) : v === 'pin' ? stick(!pin) : close(!done))}
        >
          <div style={{ ...panel, ...row }} role="status">
            <Folder aria-hidden size={18} />
            项目文件{star && <Badge tone="warning">已收藏</Badge>}
            {pin && <Badge tone="primary">已置顶</Badge>}
          </div>
        </PageHeader>
      ) : (
        <div style={panel}>
          <strong>项目列表</strong>
          <Button variant="secondary" onClick={() => show(true)}>
            城市漫游指南
          </Button>
        </div>
      )}
    </Card>
  )
}
