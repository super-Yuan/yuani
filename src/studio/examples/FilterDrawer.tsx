import { useState } from 'react'
import { FileText, Image, PlaySquare, SlidersHorizontal, Star } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Dialog } from '../../lib/Primitives.tsx'

const library = [
  { name: '设计规范.pdf', type: '文档', icon: FileText, favorite: true },
  { name: '交互动效.mp4', type: '视频', icon: PlaySquare, favorite: false },
  { name: '活动主视觉.png', type: '图片', icon: Image, favorite: true },
  { name: '调研报告.pdf', type: '文档', icon: FileText, favorite: false },
]
const all = { types: [] as string[], starred: false }
const search = (query: typeof all) =>
  library.filter(
    (item) => (!query.types.length || query.types.includes(item.type)) && (!query.starred || item.favorite),
  )

export default function FilterDrawer() {
  const [open, setOpen] = useState(false)
  const [filters, apply] = useState(all)
  const [draft, edit] = useState(all)
  const files = search(filters)
  const found = search(draft).length
  const row = { display: 'flex', alignItems: 'center', gap: 10 } as const

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ ...row, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 16 }}>团队资料</strong>
        <Badge tone="primary" role="status">
          {files.length} 份
        </Badge>
        <Button
          style={{ marginLeft: 'auto' }}
          variant="secondary"
          aria-haspopup="dialog"
          onClick={() => {
            edit(filters)
            setOpen(true)
          }}
        >
          <SlidersHorizontal size={15} aria-hidden />
          筛选
        </Button>
      </div>
      <div style={{ minHeight: 176 }}>
        {files.map(({ name, type, icon: Icon, favorite }) => (
          <div key={name} style={{ ...row, minHeight: 44, borderTop: '1px solid var(--yuani-border)' }}>
            <Icon size={17} aria-hidden color="var(--yuani-muted)" />
            <span style={{ overflowWrap: 'anywhere' }}>{name}</span>
            {favorite && (
              <Star
                size={14}
                role="img"
                aria-label="已收藏"
                fill="var(--yuani-warning)"
                color="var(--yuani-warning)"
              />
            )}
            <Badge style={{ marginLeft: 'auto', flex: 'none' }}>{type}</Badge>
          </div>
        ))}
        {!files.length && (
          <div style={{ display: 'grid', justifyItems: 'center', gap: 16, paddingTop: 36 }}>
            没有匹配的资料
            <Button variant="secondary" onClick={() => apply(all)}>
              显示全部
            </Button>
          </div>
        )}
      </div>
      <Dialog
        mode="drawer"
        open={open}
        onOpenChange={setOpen}
        side="left"
        title="筛选资料"
        description="可选择多种文件类型。未勾选时包含所有类型。"
        footer={
          <>
            <Button variant="secondary" onClick={() => edit(all)}>
              清空
            </Button>
            <Button
              onClick={() => {
                apply(draft)
                setOpen(false)
              }}
            >
              应用筛选
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <strong>文件类型</strong>
          {['文档', '图片', '视频'].map((type) => (
            <label key={type} style={{ ...row, cursor: 'pointer', minHeight: 32 }}>
              <Checkbox
                checked={draft.types.includes(type)}
                onChange={(event) =>
                  edit({
                    ...draft,
                    types: event.target.checked
                      ? [...draft.types, type]
                      : draft.types.filter((t) => t !== type),
                  })
                }
              />
              {type}
            </label>
          ))}
          <label
            style={{ ...row, cursor: 'pointer', paddingTop: 20, borderTop: '1px solid var(--yuani-border)' }}
          >
            <Checkbox
              checked={draft.starred}
              onChange={(event) => edit({ ...draft, starred: event.target.checked })}
            />
            仅看收藏
          </label>
          <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
            匹配 {found} 份资料
          </span>
        </div>
      </Dialog>
    </Card>
  )
}
