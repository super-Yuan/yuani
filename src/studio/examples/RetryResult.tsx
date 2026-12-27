import { useEffect, useState } from 'react'
import { RotateCw, FileText } from 'lucide-react'
import { Card, Result, Button, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function RetryResult() {
  const [phase, set] = useState<'failed' | 'retry' | 'done'>('failed')
  const [log, show] = useState(false)
  const [percent, update] = useState(0)
  useEffect(() => {
    if (phase !== 'retry') return
    const start = Date.now()
    const task = setInterval(() => {
      const value = Math.min(100, Math.floor((Date.now() - start) / 15))
      update(value)
      if (value >= 100) set('done')
    }, 60)
    return () => clearInterval(task)
  }, [phase])
  const pending = phase === 'retry',
    complete = phase === 'done'
  return (
    <Card>
      <Result
        status={pending ? 'info' : complete ? 'success' : 'error'}
        title={pending ? '正在重试' : complete ? '备份已完成' : '备份中断'}
        description={
          pending
            ? '继续处理剩余的 2 个文件。'
            : complete
              ? '所有 12 个文件均已完成模拟备份。'
              : '网络连接超时，已保留 10 个文件的进度。'
        }
        action={
          pending ? (
            <Button variant="secondary" onClick={() => set('failed')}>
              取消重试
            </Button>
          ) : complete ? (
            <Button variant="secondary" onClick={() => set('failed')}>
              模拟中断
            </Button>
          ) : (
            <>
              <Button variant="secondary" aria-expanded={log} onClick={() => show(!log)}>
                {log ? '收起详情' : '查看详情'}
              </Button>
              <Button
                onClick={() => {
                  update(0)
                  show(false)
                  set('retry')
                }}
              >
                <RotateCw size={15} aria-hidden />
                重试备份
              </Button>
            </>
          )
        }
      >
        {pending ? (
          <Progress value={percent} aria-label="重试进度" />
        ) : log && !complete ? (
          <div
            style={{
              ...stack,
              background: 'var(--yuani-canvas)',
              padding: 16,
              fontSize: 13,
              borderRadius: 10,
              gap: 8,
            }}
          >
            <strong>待重试文件</strong>
            {['采访记录.md', '排版清单.pdf'].map((file) => (
              <div key={file} style={row}>
                <FileText size={15} aria-hidden />
                {file}
              </div>
            ))}
          </div>
        ) : null}
      </Result>
    </Card>
  )
}
