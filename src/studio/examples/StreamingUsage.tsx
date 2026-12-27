import { useEffect, useState } from 'react'
import { Card, TokenUsage, Button } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 530,
  margin: 'auto',
  minWidth: 0,
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  padding: 'var(--yuani-space-3)',
  lineHeight: 1.75,
  borderRadius: 'var(--yuani-radius-md)',
} as const
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--yuani-space-2)' } as const

const chunks = [
  ['本次共收集 36 条反馈。', 18],
  ['其中 19 条涉及搜索效率，', 41],
  ['11 条与权限配置相关，', 63],
  ['其余 6 条为显示问题。', 81],
  ['建议优先优化搜索结果排序。', 110],
] as const
export default function StreamingUsage() {
  const [step, next] = useState(0)
  const [active, run] = useState(false)
  const done = step >= chunks.length
  useEffect(() => {
    if (!active || done) return
    const timer = window.setTimeout(() => next((n) => n + 1), 900)
    return () => window.clearTimeout(timer)
  }, [active, done, step])
  return (
    <Card style={frame}>
      <strong>流式用量 · 回放响应</strong>
      <TokenUsage input={380} output={step ? chunks[step - 1][1] : 0} limit={512} warningAt={0.9} />
      <div style={panel}>
        <span role="status">
          {done ? '输出完成' : active ? '接收中' : step ? '已暂停' : '本地示例 · 按服务端返回的累计用量更新'}
        </span>
        {step > 0 && (
          <span>
            {chunks
              .slice(0, step)
              .map((chunk) => chunk[0])
              .join('')}
          </span>
        )}
      </div>
      <div style={row}>
        <Button
          onClick={() => {
            if (done || !step) {
              next(1)
              run(true)
            } else run(!active)
          }}
        >
          {done ? '重新回放' : active ? '暂停' : step ? '继续回放' : '开始回放'}
        </Button>
        <Button
          variant="secondary"
          disabled={!step && !active}
          onClick={() => {
            run(false)
            next(0)
          }}
        >
          重置
        </Button>
      </div>
    </Card>
  )
}
