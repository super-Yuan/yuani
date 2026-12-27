import { useState } from 'react'
import { Archive, Folder, FileText, ArrowDown, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const folders = [
  {
    value: '品牌手册',
    label: '品牌手册',
    children: [
      { value: '视觉规范', label: '视觉规范', icon: <Folder size={16} /> },
      { value: '插画素材', label: '插画素材', icon: <Folder size={16} /> },
    ],
  },
  {
    value: '对外发布',
    label: '对外发布',
    children: [
      { value: '活动报道', label: '活动报道', icon: <Folder size={16} /> },
      { value: '宣传文案', label: '宣传文案', icon: <Folder size={16} /> },
    ],
  },
  { value: '存档', label: '历史存档（只读）', disabled: true },
]
export default function ArchiveSelect() {
  const [folder, set] = useState('视觉规范')
  const [done, archive] = useState(false)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .archive-select-step{animation:archive-step-in .36s var(--yuani-ease-out)}
 @keyframes archive-step-in{from{opacity:.2;translate:0 -8px}}
 }
 `}</style>
      <div style={row}>
        <Archive color="var(--yuani-primary)" size={19} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>文稿归档</strong>
        <Badge role="status" tone={done ? 'success' : 'neutral'}>
          {done ? '已归档' : '草稿'}
        </Badge>
      </div>
      <div style={{ ...stack, gap: 10, padding: 16, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <div style={row}>
          <FileText color="var(--yuani-muted)" aria-hidden size={17} />
          秋季画册说明.md
        </div>
        <ArrowDown size={16} color="var(--yuani-muted)" aria-hidden />
        <div
          key={folder + done}
          className="archive-select-step"
          style={{ ...row, color: done ? 'var(--yuani-success-text)' : 'var(--yuani-primary)' }}
        >
          <Folder size={17} aria-hidden />
          {folder}
        </div>
      </div>
      <div className="yuani-field">
        归档目录
        <Select
          mode="tree"
          aria-label="归档目录"
          items={folders}
          searchable={false}
          showPath
          clearable={false}
          value={folder}
          onChange={set}
          disabled={done}
        />
      </div>
      <span style={muted}>点击箭头展开目录，点击名称选择任意层级。</span>
      {done ? (
        <Button variant="secondary" onClick={() => archive(false)}>
          <Undo2 size={15} aria-hidden />
          撤销归档
        </Button>
      ) : (
        <Button onClick={() => archive(true)}>确认归档</Button>
      )}
    </Card>
  )
}
