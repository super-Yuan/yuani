import { useEffect, useState } from 'react'
import { Bubble, Button, Card, Checkbox } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  width: '100%',
  maxWidth: 500,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  fontSize: 'var(--yuani-text-sm)',
} as const
export default function RetryBubble() {
  const [status, change] = useState<'done' | 'error' | 'loading' | 'stopped'>('error')
  const [offline, setOffline] = useState(false)
  const [attempt, count] = useState(0)
  useEffect(() => {
    if (status !== 'loading') return
    const timer = window.setTimeout(() => change(offline ? 'error' : 'done'), 1300)
    return () => window.clearTimeout(timer)
  }, [status, offline])
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>本地重试演练</strong>
        <label style={row}>
          <Checkbox
            checked={offline}
            disabled={status === 'loading'}
            onChange={(e) => setOffline(e.currentTarget.checked)}
          />
          模拟断网
        </label>
      </div>
      <Bubble role="user" content="帮我汇总设计评审的待办事项。" />
      <Bubble
        status={status}
        content={
          status === 'done'
            ? '还有 2 项待办。\n周二核对图标尺寸，周三整理交付清单。'
            : status === 'error'
              ? '读取评审记录超时，请检查网络后重试。'
              : ''
        }
        onRetry={() => {
          count(attempt + 1)
          change('loading')
        }}
      />
      <div style={row}>
        <span style={{ color: 'var(--yuani-muted)', marginRight: 'auto' }}>已尝试 {attempt + 1} 次</span>
        {status === 'loading' ? (
          <Button variant="secondary" onClick={() => change('stopped')}>
            取消重试
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              count(0)
              setOffline(false)
              change('error')
            }}
          >
            重新演练
          </Button>
        )}
      </div>
    </Card>
  )
}
