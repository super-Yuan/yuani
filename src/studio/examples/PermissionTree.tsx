import { useState } from 'react'
import { ShieldCheck, FolderKey, LockKeyhole, BookOpen, Save } from 'lucide-react'
import { Card, Tree, Button, Segmented, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const items = [
  {
    value: 'edit',
    label: '内容管理',
    icon: <BookOpen size={16} />,
    children: [
      { value: 'read', label: '查看稿件', disabled: true, icon: <LockKeyhole size={14} /> },
      { value: 'write', label: '编辑稿件' },
      { value: 'publish', label: '发布文章' },
    ],
  },
  {
    value: 'library',
    label: '素材库',
    icon: <FolderKey size={16} />,
    children: [
      { value: 'browse', label: '浏览素材' },
      { value: 'upload', label: '上传图片' },
      { value: 'archive', label: '归档文件' },
    ],
  },
]
const roles: Record<string, string[]> = {
  编辑: ['read', 'write', 'browse', 'upload'],
  审校: ['read', 'browse'],
}
const permissions = items.flatMap((node) => node.children)
export default function PermissionTree() {
  const [saved, save] = useState(roles)
  const [role, switchRole] = useState('编辑')
  const [checks, select] = useState(roles['编辑'])
  const [notice, report] = useState('')
  const grants = permissions.filter((child) => checks.includes(child.value))
  const changed = permissions.some(
    ({ value }) => checks.includes(value) !== saved[role].includes(value),
  )
  return (
    <Card style={stack}>
      <div style={row}>
        <ShieldCheck size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>内容中心权限</strong>
        <Segmented
          aria-label="当前角色"
          options={Object.keys(roles)}
          value={role}
          onChange={(next) => {
            switchRole(next)
            select(saved[next])
            report('')
          }}
        />
      </div>
      <Tree
        mode="checkable"
        aria-label="角色权限"
        items={items}
        value={checks}
        defaultExpanded={['edit', 'library']}
        searchPlaceholder="搜索权限或模块"
        onChange={(next) => {
          select(next)
          report('')
        }}
      />
      <div style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 14 }}>
        <Badge tone="primary">
          已授权 {grants.length} / {permissions.length}
        </Badge>
        <small style={{ color: 'var(--yuani-muted)', marginInlineEnd: 'auto' }} role="status">
          {notice || '查看稿件为固定权限'}
        </small>
        <Button
          disabled={!changed}
          onClick={() => {
            save({ ...saved, [role]: checks })
            report('已保存' + role + '权限')
          }}
        >
          <Save size={15} aria-hidden />
          保存权限
        </Button>
      </div>
    </Card>
  )
}
