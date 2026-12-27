import { useState } from 'react'
import { FolderOpen, ShieldCheck } from 'lucide-react'
import { Card, Upload, FilePreview, Select } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

export default function LocalFiles() {
  const [files, setFiles] = useState<File[]>([])
  const [active, pick] = useState<File>()
  const current = active && files.includes(active) ? active : files.at(-1)
  return (
    <Card style={grid}>
      <div style={row}>
        <FolderOpen size={20} color="var(--yuani-primary)" />
        <strong>本地阅览室</strong>
        <span style={{ ...quiet, marginLeft: 'auto' }}>最多 5 份</span>
      </div>
      <Upload
        label="选择文件或拖到这里"
        hint="文档、图片、音视频 · 每份 32 MiB 以内"
        multiple
        maxFiles={5}
        maxSize={32 * 1024 * 1024}
        value={files}
        onChange={(next) => {
          setFiles(next)
          pick(next.at(-1))
        }}
      />
      {files.length > 1 && (
        <Select
          aria-label="切换本地文件"
          value={String(files.indexOf(current!))}
          onChange={(e) => pick(files[+e.currentTarget.value])}
        >
          {files.map((f, i) => (
            <option key={i} value={i}>
              {f.name}
            </option>
          ))}
        </Select>
      )}
      <FilePreview file={current} height={300} />
      <div style={{ ...row, ...quiet }}>
        <ShieldCheck size={16} color="var(--yuani-success-text)" />
        仅在本页预览，刷新后清空。
      </div>
    </Card>
  )
}
