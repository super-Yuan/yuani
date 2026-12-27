import { useState } from 'react'
import { ClipboardPaste } from 'lucide-react'
import { Card, Upload, Badge, Button } from '../../lib/Primitives.tsx'

export default function UploadClipboard() {
  const [files, setFiles] = useState<File[]>([])
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <ClipboardPaste size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>问题截图</strong>
        <Badge tone={files.length === 3 ? 'success' : 'primary'}>{files.length} / 3 张</Badge>
      </div>
      <Upload
        value={files}
        onChange={setFiles}
        pastable
        multiple
        maxFiles={3}
        accept="image/png,image/jpeg,image/webp"
        maxSize={3 * 1024 * 1024}
        label="选择、拖放或粘贴截图"
        hint="按 Tab 聚焦后用 Ctrl / ⌘ + V 粘贴 · PNG、JPG、WebP · 单张 3 MB"
      />
      <div
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'center',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }} role="status">
          {files.length
            ? '已选择 ' + Math.ceil(files.reduce((n, f) => n + f.size, 0) / 1024) + ' KB'
            : '文件仅在本机预选'}
        </span>
        <Button variant="secondary" disabled={!files.length} onClick={() => setFiles([])}>
          全部清除
        </Button>
      </div>
    </Card>
  )
}
