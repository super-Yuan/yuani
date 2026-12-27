import { useState } from 'react'
import { Copy, Receipt } from 'lucide-react'
import { PageHeader, Input, Badge, Card } from '../../lib/Primitives.tsx'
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

const code = 'QT-0218'
export default function InvoicePageHeader() {
  const [editing, edit] = useState(false)
  const [approved, approve] = useState(false)
  const [count, change] = useState('4')
  const [notice, show] = useState('')
  return (
    <Card style={stack}>
      <PageHeader
        headingLevel={2}
        title={'报价单 ' + code}
        description="云间书店 · 陈列设计"
        status={<Badge tone={approved ? 'success' : 'warning'}>{approved ? '已确认' : '待确认'}</Badge>}
        actions={[
          {
            value: 'approve',
            label: approved ? '撤销确认' : '确认报价',
            primary: true,
            disabled: editing || !count,
          },
          {
            value: 'edit',
            label: editing ? '保存数量' : '编辑数量',
            disabled: approved || (editing && !count),
          },
          { value: 'copy', label: '复制单号', icon: <Copy size={15} /> },
        ]}
        onAction={async (value) => {
          show('')
          if (value === 'edit') edit(!editing)
          if (value === 'approve') approve(!approved)
          if (value === 'copy') {
            try {
              await navigator.clipboard.writeText(code)
              show('已复制单号')
            } catch {
              show('请手动复制 ' + code)
            }
          }
        }}
      />
      <div style={panel}>
        <div style={row}>
          <Receipt aria-hidden size={17} />
          展示立牌 · 每件 180 元
        </div>
        {editing ? (
          <Input
            aria-label="数量"
            type="number"
            min={1}
            max={99}
            value={count}
            onChange={(e) => {
              const v = e.currentTarget.value
              if (!v || /^[1-9]\d?$/.test(v)) change(v)
            }}
          />
        ) : (
          <span>{count} 件</span>
        )}
        <strong role="status">
          {notice || '合计 ¥' + (Number(count) * 180).toLocaleString('zh-CN')}
        </strong>
      </div>
    </Card>
  )
}
