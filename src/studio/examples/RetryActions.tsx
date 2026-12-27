import { useEffect, useState } from 'react'
import { Bubble, Button, MessageActions, type BubbleStatus } from '../../lib/Primitives.tsx'

const frame = {
  minWidth: 0,
  width: '100%',
  maxWidth: 540,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-3)',
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

const results = [
  '本周收到 18 条反馈，已处理 14 条，剩余 4 条待跟进。',
  '反馈处理进度为 14 / 18，建议优先跟进尚未解决的 4 条。',
]
export default function RetryActions() {
  const [status, set] = useState<BubbleStatus>('error')
  const [index, change] = useState(0)
  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => set('done'), 1800)
    return () => window.clearTimeout(timer)
  }, [status])
  const content =
    status === 'error'
      ? '暂时无法生成摘要，请重试。'
      : status === 'done'
        ? results[index]
        : status === 'stopped'
          ? '已取消本次生成。'
          : ''
  return (
    <div style={frame}>
      <strong>反馈摘要 · 重试与取消</strong>
      <Bubble content={content} status={status} copyable={false} />
      <MessageActions
        content={content}
        status={status}
        copyable={status === 'done'}
        onRetry={() => {
          if (status === 'done') change(index === 0 ? 1 : 0)
          set('loading')
        }}
        items={status === 'loading' ? [{ id: 'cancel', label: '取消生成' }] : []}
        onAction={() => set('stopped')}
      />
      <span style={note}>使用本地延迟模拟请求，重试后可取消或等待完成。</span>
      <Button
        variant="secondary"
        disabled={status === 'error'}
        onClick={() => {
          change(0)
          set('error')
        }}
      >
        模拟失败
      </Button>
    </div>
  )
}
