import { useEffect, useState } from 'react'
import { CloudUpload, Paperclip, RotateCcw, X } from 'lucide-react'
import { Badge, Button, Card, Upload } from '../../lib/Primitives.tsx'

function sample() {
  return new File(['# 交互评审\n\n对比新版导航、搜索和键盘操作。'], '评审说明.md', {
    type: 'text/markdown',
    lastModified: 0,
  })
}

export default function UploadQueue() {
  const [files, setFiles] = useState<File[]>(() => [sample()])
  const [progress, setProgress] = useState(0)
  const running = progress > 0 && progress < 100
  const complete = progress === 100
  const row = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } as const

  // 本地模拟传输。取消、完成或离开示例时清理计时器。
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setProgress((n) => Math.min(n + 6, 100)), 100)
    return () => window.clearInterval(timer)
  }, [running])

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
        .review-upload-track { height: 5px; overflow: hidden; border-radius: 8px; background: var(--yuani-border); }
        .review-upload-track > div { height: 100%; transform-origin: left; background: var(--yuani-primary); }
        .review-upload-track[aria-valuenow="100"] > div { background: var(--yuani-success); }
        @media (prefers-reduced-motion: no-preference) {
          .review-upload-track > div { transition: transform .12s linear, background-color var(--yuani-duration-base); }
        }
      `}</style>
      <div style={row}>
        <Paperclip size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>评审附件</strong>
        <Badge tone={complete ? 'success' : 'primary'}>{files.length} / 3 个文件</Badge>
      </div>
      <Upload
        multiple
        accept=".pdf,.md,.txt"
        maxFiles={3}
        maxSize={5 * 1024 * 1024}
        hint="PDF、MD、TXT · 每个不超过 5 MB"
        disabled={running}
        value={files}
        onChange={(next) => {
          setProgress(0)
          setFiles(next)
        }}
      />
      <div className="review-upload-track" role="progressbar" aria-label="上传进度" aria-valuenow={progress}>
        <div style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span
          role="status"
          style={{ color: 'var(--yuani-muted)', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}
        >
          {complete ? '模拟上传完成' : running ? '模拟上传中' : '仅在本地模拟'}
          {running && <span aria-hidden> · {progress}%</span>}
        </span>
        {!files.length ? (
          <Button variant="secondary" onClick={() => setFiles([sample()])}>
            <RotateCcw size={15} aria-hidden />
            恢复示例
          </Button>
        ) : (
          <Button variant={running ? 'secondary' : 'primary'} onClick={() => setProgress(running ? 0 : 1)}>
            {running ? <X size={15} aria-hidden /> : <CloudUpload size={16} aria-hidden />}
            {running ? '取消上传' : complete ? '再次模拟' : '模拟上传'}
          </Button>
        )}
      </div>
    </Card>
  )
}
