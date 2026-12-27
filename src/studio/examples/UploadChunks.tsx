import { useRef, useState } from 'react'
import { HardDrive } from 'lucide-react'
import { Card, Button, Upload } from '../../lib/Primitives.tsx'

function sample() {
  return new File([new Uint8Array(768 * 1024)], '展览平面图.bin', { lastModified: 0 })
}

export default function UploadChunks() {
  const [files, select] = useState<File[]>(() => [sample()])
  const [finished, setFinished] = useState(false)
  const [interrupt, setInterrupt] = useState(false)
  const failed = useRef(false)
  const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <HardDrive size={19} color="var(--yuani-primary)" aria-hidden />
        <strong>设计附件传输</strong>
      </div>
      <Upload
        value={files}
        onChange={(next) => {
          select(next)
          setFinished(false)
        }}
        maxSize={4 * 1024 * 1024}
        chunkSize={65536}
        resumeKey="example:local-plan:v1"
        label="选择附件"
        hint="最大 4 MB · 每片 64 KB · 本机演示，不发送文件"
        request={async ({ chunk, signal }) => {
          // 在本机读取当前片。真实服务可将 request 替换为受信任的 action 地址。
          await chunk.arrayBuffer()
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(resolve, 350)
            const stop = () => {
              window.clearTimeout(timer)
              reject(new Error('已停止'))
            }
            if (signal.aborted) stop()
            else signal.addEventListener('abort', stop, { once: true })
          })
          if (failed.current) {
            failed.current = false
            setInterrupt(false)
            throw new Error('本机模拟中断，点击重试继续。')
          }
        }}
        onSuccess={() => setFinished(true)}
      />
      <div style={row}>
        {!files.length || finished ? (
          <Button
            variant="secondary"
            onClick={() => {
              select([sample()])
              setFinished(false)
            }}
          >
            重载示例文件
          </Button>
        ) : (
          <Button
            variant="secondary"
            disabled={interrupt}
            onClick={() => {
              failed.current = true
              setInterrupt(true)
            }}
          >
            {interrupt ? '等待下一个分片' : '模拟中断'}
          </Button>
        )}
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {finished ? '所有分片已确认' : '暂停后刷新，再选择相同文件即可续传。'}
        </span>
      </div>
    </Card>
  )
}
