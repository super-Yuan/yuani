import { useState } from 'react'
import { AgentTrace, Button } from '../../lib/Primitives.tsx'
const history = [
  {
    id: 'read',
    title: '读取运单',
    agent: '调度助手',
    duration: 275,
    status: '成功',
    detail: '已读取运单 YD-1038。',
  },
  {
    id: 'stock',
    title: '核对仓位',
    agent: '库存服务',
    duration: 3000,
    status: '超时',
    detail: '未收到仓库答复，请重试仓位查询。',
  },
]
export default function TraceRetry() {
  const [phase, change] = useState('failed')
  const [id, select] = useState('stock')
  const calls =
    phase === 'failed'
      ? history
      : [
          ...history,
          phase === 'waiting'
            ? {
                id: 'retry',
                title: '再次核对仓位',
                agent: '库存服务',
                status: '进行中',
                detail: '正在重试查询，原调用记录已保留。',
              }
            : {
                id: 'retry',
                title: '再次核对仓位',
                agent: '库存服务',
                duration: 640,
                status: '成功',
                detail: '华东一仓尚有 8 个可用仓位。',
              },
        ]
  async function retry() {
    select('retry')
    change('waiting')
    await new Promise((resolve) => setTimeout(resolve, 640))
    change('ok')
  }
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <AgentTrace items={calls} activeId={id} onSelect={select} />
      <div>
        {phase === 'ok' ? (
          <Button
            variant="secondary"
            onClick={() => {
              select('stock')
              change('failed')
            }}
          >
            恢复初始记录
          </Button>
        ) : (
          <Button disabled={phase === 'waiting'} onClick={retry}>
            {phase === 'waiting' ? '查询中…' : '模拟重试'}
          </Button>
        )}
      </div>
    </div>
  )
}
