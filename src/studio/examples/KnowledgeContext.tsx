import { useState } from 'react'
import { Card, ContextPicker } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 530,
  margin: 'auto',
  minWidth: 0,
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  padding: 'var(--yuani-space-3)',
  lineHeight: 1.75,
  borderRadius: 'var(--yuani-radius-md)',
} as const

const records = [
  {
    id: 'tenant',
    title: '工作区迁移',
    group: '操作指南',
    description: '导出数据后，在目标工作区导入并逐项确认成员权限。',
  },
  {
    id: 'role',
    title: '成员角色一览',
    group: '权限管理',
    description: '管理员可邀请成员。协作者可修改已共享的项目。',
  },
  {
    id: 'history',
    title: '操作历史保留范围',
    group: '权限管理',
    description: '工作区管理员可查询近 90 天的操作历史。',
  },
  { id: 'private', title: '内部审计档案', group: '受限资料', disabled: true },
]

export default function KnowledgeContext() {
  const [preview, open] = useState(records[0].id)
  const current = records.find((item) => item.id === preview)
  const [selected, set] = useState(['tenant'])
  return (
    <Card style={frame}>
      <strong>知识问答 · 选择参考资料</strong>
      <ContextPicker
        items={records}
        defaultSelectedIds={['tenant']}
        max={2}
        onChange={set}
        onPreview={open}
      />
      <div style={panel} role="status">
        <strong>原文预览 · {current?.title}</strong>
        <span>{current?.description}</span>
        <span style={{ color: 'var(--yuani-muted)' }}>
          已关联 {selected.length} 份资料，预览不会更改关联。
        </span>
      </div>
    </Card>
  )
}
