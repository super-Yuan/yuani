import { useState } from 'react'
import { Pin } from 'lucide-react'
import { Card, List, Badge, Button } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
} as const

const releases = [
  {
    version: '3.4.1',
    month: '六月',
    date: '06.24',
    note: '导出的图片保留原始拍摄日期。',
  },
  {
    version: '3.4.0',
    month: '六月',
    date: '06.08',
    note: '新增多端批注同步与版本对比。',
  },
  {
    version: '3.3.1',
    month: '五月',
    date: '05.17',
    note: '修复远程同步时缩略图闪烁的问题。',
  },
  { version: '3.3.0', month: '五月', date: '05.05', note: '', retired: true },
  {
    version: '3.2.0',
    month: '四月',
    date: '04.18',
    note: '开放多选与批量导出。',
  },
]
export default function ReleaseGroups() {
  const [open, expand] = useState(['六月'])
  const [active, select] = useState(releases[0])
  const [pinned, pin] = useState(releases[1].version)
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ marginInlineEnd: 'auto' }}>相册客户端 · 版本归档</strong>
        <Badge tone="primary">固定 v{pinned}</Badge>
      </div>
      <List
        mode="grouped"
        items={releases}
        aria-label="版本列表"
        rowKey={(item) => item.version}
        groupBy={(item) => item.month}
        expandedGroups={open}
        onExpandedChange={(groups) => expand(groups.slice(-1))}
        selectedKey={active.version}
        onItemSelect={(item) => select(item)}
        isItemDisabled={(item) => !!item.retired}
        renderItem={(item) => (
          <span style={row}>
            <small style={{ color: 'var(--yuani-muted)' }}>{item.date}</small>
            <b style={{ marginInlineEnd: 'auto' }}>v{item.version}</b>
            {item.retired ? (
              <Badge>已下线</Badge>
            ) : pinned === item.version ? (
              <Badge tone="success">已固定</Badge>
            ) : null}
          </span>
        )}
      />
      <div role="status" style={{ fontSize: 13, lineHeight: 1.7 }}>
        <b>v{active.version} 更新说明</b>
        <div style={{ color: 'var(--yuani-muted)' }}>{active.note}</div>
      </div>
      <Button disabled={active.version === pinned} onClick={() => pin(active.version)}>
        <Pin aria-hidden size={14} />
        {active.version === pinned ? '已固定此版本' : '固定此版本'}
      </Button>
    </Card>
  )
}
