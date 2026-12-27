import { useState, type Key } from 'react'
import { FolderOpen, Folder, Star, Type, Image } from 'lucide-react'
import { Card, Table, Button, Switch, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

type FileItem = { name: string; size: number; files?: FileItem[] }
const library: FileItem[] = [
  {
    name: '海报',
    size: 22,
    files: [
      { name: '霞光', size: 14 },
      { name: '潮汐', size: 8 },
    ],
  },
  {
    name: '字体',
    size: 9,
    files: [
      { name: '方圆', size: 3 },
      { name: '凝墨', size: 6 },
    ],
  },
]
export default function StudioTable() {
  const [saved, setSaved] = useState(['方圆'])
  const [only, filter] = useState(false)
  const [open, expand] = useState<Key[]>(['海报'])
  const rows = only
    ? library.flatMap((dir) => {
        const files = dir.files?.filter((f) => saved.includes(f.name)) ?? []
        return files.length ? [{ ...dir, files, size: files.reduce((n, f) => n + f.size, 0) }] : []
      })
    : library
  const count = rows.reduce((n, r) => n + (r.files?.length ?? 0), 0)
  const size = rows.reduce((n, r) => n + r.size, 0)
  function star(name: string) {
    const selected = saved.includes(name)
    return (
      <Button
        variant="secondary"
        aria-label={(selected ? '取消收藏' : '收藏') + name}
        aria-pressed={selected}
        style={{
          width: 32,
          minHeight: 30,
          padding: 0,
          borderColor: 'transparent',
          backgroundColor: selected ? 'var(--yuani-warning-soft)' : undefined,
          color: selected ? 'var(--yuani-warning-text)' : undefined,
        }}
        onClick={() => setSaved(selected ? saved.filter((s) => s !== name) : [...saved, name])}
      >
        <Star size={16} aria-hidden fill={selected ? 'currentColor' : 'none'} />
      </Button>
    )
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>工作室文件</strong>
        <Badge tone="warning">
          <Star aria-hidden size={13} fill="currentColor" /> {saved.length} 项收藏
        </Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span role="status" style={muted}>
          {count} 个文件 · {size} MB
        </span>
        <label style={{ ...row, fontSize: 13 }}>
          只看收藏
          <Switch
            checked={only}
            onChange={(e) => {
              filter(e.currentTarget.checked)
              expand(e.currentTarget.checked ? library.map((d) => d.name) : ['海报'])
            }}
          />
        </label>
      </div>
      <Table<FileItem>
        mode="tree"
        aria-label="工作室文件"
        rows={rows}
        rowKey={(r) => r.name}
        getChildren={(r) => r.files}
        density="compact"
        expandedKeys={open}
        onExpandedChange={expand}
        empty="还没有收藏，关闭筛选后点星标。"
        columns={[
          {
            key: 'name',
            title: '文件名',
            render: (r) => {
              const Icon = r.files
                ? open.includes(r.name)
                  ? FolderOpen
                  : Folder
                : ['霞光', '潮汐'].includes(r.name)
                  ? Image
                  : Type
              return (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                  <Icon
                    aria-hidden
                    size={16}
                    color={r.files ? 'var(--yuani-primary)' : 'var(--yuani-muted)'}
                  />
                  {r.name}
                </span>
              )
            },
          },
          {
            key: 'size',
            title: '大小',
            align: 'right',
            sort: (a, b) => a.size - b.size,
            render: (r) => <span style={{ whiteSpace: 'nowrap' }}>{r.size} MB</span>,
          },
          {
            key: 'star',
            title: '收藏',
            align: 'center',
            width: 52,
            render: (r) =>
              r.files ? (
                <span style={muted}>
                  {r.files.filter((f) => saved.includes(f.name)).length}/{r.files.length}
                </span>
              ) : (
                star(r.name)
              ),
          },
        ]}
      />
      <span style={muted}>点星标收藏文件，筛选时按目录重新统计大小。</span>
    </Card>
  )
}
