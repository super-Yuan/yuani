import { useState } from 'react'
import { Card, Button, ToolCall } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
  width: '100%',
  maxWidth: 590,
  margin: 'auto',
} as const
export default function AuthorizeTools() {
  const [params, update] = useState<Record<string, unknown>>({ 范围: '工单摘要', 数量: 5 })
  const [done, finish] = useState(false)
  const [authorized, grant] = useState<string[]>([])
  const calls = [
    { id: 'summary', name: '导出摘要', params, risk: '文件可能包含客户信息，请先核对范围。' },
    { id: 'note', name: '创建复核任务', params: { 负责人: '值班主管' }, risk: '将新增一项待办。' },
  ]
  return (
    <Card style={frame}>
      <ToolCall
        name="核对数据范围"
        params={params}
        risk="请核对本次导出的记录数。"
        status={done ? 'done' : 'confirm'}
        onParamsChange={(value) => {
          const count = value.数量
          if (
            typeof count !== 'number' ||
            !Number.isInteger(count) ||
            count < 1 ||
            count > 20 ||
            value.范围 !== '工单摘要' ||
            Object.keys(value).length !== 2
          )
            return '范围须为工单摘要，数量须为 1 到 20 的整数。'
          update(value)
        }}
        onConfirm={() => finish(true)}
        confirmLabel="确认范围"
        result={done ? { 范围: params.范围, 可导出数量: params.数量 } : undefined}
      />
      {done && (
        <ToolCall
          name="复核工具授权"
          status={authorized.length ? 'done' : 'confirm'}
          batch={calls}
          onAuthorize={(ids) => grant(ids)}
          result={authorized.length ? { 授权清单: authorized, 已执行: 0 } : undefined}
        />
      )}
      <small>示例仅记录授权，不会导出记录或创建任务。</small>
      <Button
        variant="secondary"
        onClick={() => {
          finish(false)
          grant([])
          update({ 范围: '工单摘要', 数量: 5 })
        }}
      >
        重新核对
      </Button>
    </Card>
  )
}
