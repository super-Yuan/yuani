import { useState } from 'react'
import { FolderOpen, ListChecks, Check, Layers } from 'lucide-react'
import { CommandPalette, Badge, Card } from '../../lib/Primitives.tsx'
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

export default function CommandWorkspace() {
  const [view, show] = useState('项目概览')
  const [done, finish] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <Layers size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>设计工作区</strong>
        <Badge tone="primary">{view}</Badge>
      </div>
      <CommandPalette
        triggerLabel="查找页面或执行操作"
        items={[
          {
            group: '前往',
            value: '项目概览',
            label: '项目概览',
            description: '查看本周交付进度',
            icon: <FolderOpen />,
            keywords: ['project'],
          },
          {
            group: '前往',
            value: '任务清单',
            label: '任务清单',
            description: '查看当前任务',
            icon: <ListChecks />,
            keywords: ['task'],
          },
          {
            group: '任务',
            value: 'toggle',
            label: done ? '重新打开任务' : '标记当前任务为完成',
            icon: <Check />,
          },
        ]}
        onSelect={(value) => (value === 'toggle' ? finish(!done) : show(value))}
      />
      <div style={panel} role="status">
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {view === '项目概览' ? '本周交付 · ' + (done ? '3 / 3' : '2 / 3') : '当前任务'}
        </span>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>更新交互规范</strong>
          <Badge tone={done ? 'success' : 'warning'}>{done ? '已完成' : '进行中'}</Badge>
        </div>
        {view === '项目概览' && (
          <div style={{ height: 6, background: 'var(--yuani-border)', borderRadius: 9 }}>
            <div
              style={{
                width: done ? '100%' : '67%',
                background: 'var(--yuani-primary)',
                height: '100%',
                borderRadius: 9,
              }}
            />
          </div>
        )}
      </div>
    </Card>
  )
}
