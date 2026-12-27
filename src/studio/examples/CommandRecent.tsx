import { useState } from 'react'
import { FileText, History } from 'lucide-react'
import { CommandPalette, Button, Badge, Card } from '../../lib/Primitives.tsx'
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

const docs = ['新同事手册', '差旅报销指南', '产品周会纪要', '采购申请流程']
export default function CommandRecent() {
  const [recent, setRecent] = useState<string[]>([])
  const [open, toggle] = useState(false)
  const choices = [...recent, ...docs.filter((d) => !recent.includes(d))]
  return (
    <Card style={stack}>
      <div style={row}>
        <History size={18} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>团队文档</strong>
        <Badge>最近 {recent.length} 篇</Badge>
      </div>
      <CommandPalette
        open={open}
        onOpenChange={toggle}
        title="打开文档"
        triggerLabel="切换文档"
        items={choices.map((d) => ({
          value: d,
          label: d,
          group: recent.includes(d) ? '最近访问' : '文档库',
          icon: <FileText />,
        }))}
        onSelect={(doc) => setRecent([doc, ...recent.filter((d) => d !== doc)].slice(0, 3))}
      />
      <div style={panel}>
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>当前文档</span>
        <strong role="status">{recent[0] ?? '尚未打开'}</strong>
        {recent.slice(1).map((doc) => (
          <span key={doc}>{doc}</span>
        ))}
      </div>
      <Button variant="secondary" disabled={!recent.length} onClick={() => setRecent([])}>
        清空访问记录
      </Button>
    </Card>
  )
}
