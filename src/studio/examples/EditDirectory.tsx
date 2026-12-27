import { useState } from 'react'
import { Card, Tree, type TreeNode } from '../../lib/Primitives.tsx'

export default function EditDirectory() {
  const [items, setItems] = useState<TreeNode[]>([
    {
      value: 'root',
      label: '品牌资产',
      children: [
        { value: 'icon', label: '图标库' },
        { value: 'cover', label: '封面模板' },
      ],
    },
    { value: 'legacy', label: '历史归档', disabled: true },
  ])
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>资源目录</strong>
      <Tree
        aria-label="资源目录"
        items={items}
        defaultExpanded={['root']}
        editable
        copyable
        onItemsChange={setItems}
      />
      <span>双击名称可编辑，复制目录时会保留子节点。</span>
    </Card>
  )
}
