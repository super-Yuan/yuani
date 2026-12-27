import { useId, useState } from 'react'
import { FileText, FolderOpen, MoveRight, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'

const folders = [
  {
    label: '项目空间',
    value: '项目空间',
    children: [
      {
        label: '设计组',
        value: '设计组',
        children: [
          { label: '调研资料', value: '调研资料' },
          { label: '评审记录', value: '评审记录' },
        ],
      },
      {
        label: '研发组',
        value: '研发组',
        children: [
          { label: '需求文档', value: '需求文档' },
          { label: '版本日志', value: '版本日志' },
        ],
      },
    ],
  },
  {
    label: '个人空间',
    value: '个人空间',
    children: [
      { label: '待读清单', value: '待读清单' },
      { label: '我的收藏', value: '我的收藏' },
    ],
  },
  { label: '历史归档', value: '历史归档', disabled: true },
]
export default function ArchiveCascader() {
  const id = useId()
  const [path, select] = useState<string[]>([])
  const [moved, move] = useState(false)
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={row}>
        <FolderOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>归档文件</strong>
        <Badge tone={moved ? 'success' : 'neutral'} role="status">
          {moved ? '已归档' : '待整理'}
        </Badge>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          background: 'var(--yuani-canvas)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <FileText size={24} color="var(--yuani-primary)" style={{ flex: 'none' }} aria-hidden />
        <div>
          <strong>访谈纪要.pdf</strong>
          <div style={{ marginTop: 5, fontSize: 12, color: 'var(--yuani-muted)' }}>
            {moved ? path.join(' / ') : '收件箱'} · 1.8 MB
          </div>
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>目标文件夹</label>
        <Select
          mode="cascader"
          id={id}
          aria-label="目标文件夹"
          placeholder="选择存放位置"
          options={folders}
          disabled={moved}
          value={path}
          onChange={select}
        />
      </div>
      <Button disabled={!path.length} variant={moved ? 'secondary' : 'primary'} onClick={() => move(!moved)}>
        {moved ? (
          <>
            <Undo2 size={16} aria-hidden />
            撤销归档
          </>
        ) : (
          <>
            移动文件
            <MoveRight size={16} aria-hidden />
          </>
        )}
      </Button>
    </Card>
  )
}
