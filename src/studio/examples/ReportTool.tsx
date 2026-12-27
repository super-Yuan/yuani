import { useState, useEffect } from 'react'
import { Badge, Button, Checkbox, ToolCall, type ToolCallProps } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const records = [
  { id: 'A-18', minutes: 18 },
  { id: 'A-19', minutes: null },
  { id: 'A-20', minutes: 26 },
]
const durations = records.flatMap((r) => (r.minutes === null ? [] : [r.minutes]))
const invalid = records.filter((r) => r.minutes === null).map((r) => r.id)

export default function ReportTool() {
  const [status, setStatus] = useState<ToolCallProps['status']>('confirm')
  const [skip, change] = useState(false)
  const [attempt, count] = useState(0)
  const busy = status === 'running'
  const error = status === 'error'
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setStatus(invalid.length && !skip ? 'error' : 'done'), 1200)
    return () => window.clearTimeout(timer)
  }, [busy, skip])
  function calculate() {
    count(attempt + 1)
    setStatus('running')
  }
  const average = durations.reduce((a, b) => a + b, 0) / durations.length
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>客服工单 · 本地试算</strong>
        <Badge tone="primary">执行 {attempt} 次</Badge>
      </div>
      <div style={{ ...row, ...muted, justifyContent: 'space-between' }}>
        {records.map((item) => (
          <span key={item.id}>
            {item.id} · {item.minutes === null ? '缺失' : item.minutes + ' 分钟'}
          </span>
        ))}
      </div>
      <ToolCall
        name="计算平均处理时长"
        status={status}
        params={{ 样本: records.length + ' 条', 缺失处理: skip ? '跳过问题记录' : '停止统计' }}
        result={
          busy
            ? '正在核对工单…'
            : error
              ? invalid.join('、') + ' 缺少时长。可在下方选择跳过问题记录后重试。'
              : status === 'done'
                ? '平均 ' +
                  average +
                  ' 分钟。统计 ' +
                  durations.length +
                  ' 条，跳过 ' +
                  invalid.length +
                  ' 条。'
                : status === 'rejected'
                  ? '已取消计算。'
                  : undefined
        }
        onConfirm={calculate}
        onRetry={calculate}
        onReject={() => setStatus('rejected')}
      />
      {error && (
        <label style={row}>
          <Checkbox checked={skip} onChange={(e) => change(e.currentTarget.checked)} />
          跳过问题记录
        </label>
      )}
      {!busy && status !== 'confirm' && (
        <Button
          variant="secondary"
          onClick={() => {
            change(false)
            setStatus('confirm')
            count(0)
          }}
        >
          重置试算
        </Button>
      )}
    </div>
  )
}
