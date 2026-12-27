import { useState } from 'react'
import { CopyCheck, ListChecks, ScanLine } from 'lucide-react'
import { Badge, Button, Card, Toast } from '../../lib/Primitives.tsx'

const items = [
  { name: '文件命名', detail: '8 份文件命名规范', tone: 'success' },
  { name: '图片描述', detail: '有 2 张图片缺少替代文本', tone: 'warning' },
  { name: '分享范围', detail: '仅团队成员可访问', tone: 'info' },
] as const

export default function BatchToast() {
  const [run, scan] = useState(0)
  const [hidden, dismiss] = useState<number[]>([])
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <ListChecks aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>发布前检查</strong>
        <Badge tone={run ? 'warning' : 'neutral'}>{run ? '1 项待完善' : '3 项待检查'}</Badge>
      </div>
      {items.map(({ name, detail, tone }, i) => (
        <div
          key={name}
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
          }}
        >
          <span>{name}</span>
          {run ? (
            <Badge tone={tone}>{detail}</Badge>
          ) : (
            <CopyCheck aria-hidden size={17} color="var(--yuani-muted)" />
          )}
          <Toast
            key={run}
            open={!!run && !hidden.includes(i)}
            tone={tone}
            duration={3500 + 1000 * i}
            onOpenChange={() => dismiss((prev) => [...prev, i])}
          >
            {detail}
          </Toast>
        </div>
      ))}
      <Button
        onClick={() => {
          scan(run + 1)
          dismiss([])
        }}
      >
        <ScanLine aria-hidden size={16} />
        {run ? '重新检查' : '开始检查'}
      </Button>
    </Card>
  )
}
