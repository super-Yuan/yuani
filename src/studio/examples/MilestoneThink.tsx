import { useState } from 'react'
import { Card, Button, Think, type ThinkStage } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
  width: '100%',
  maxWidth: 590,
  margin: 'auto',
} as const
const items = [
  { id: 'source', title: '读取档案', summary: '已读取 12 份条款。', elapsed: 0.43 },
  { id: 'match', title: '核对引用', summary: '2 处引文需要复核。', elapsed: 1.24 },
  { id: 'result', title: '整理摘要', summary: '已汇总 3 个公开结论。', elapsed: 0.36 },
]
export default function MilestoneThink() {
  const [step, advance] = useState(1)
  const stages: ThinkStage[] = items.map((item, i) => ({
    ...item,
    status: i < step ? 'done' : i === step ? 'running' : 'pending',
    summary: i < step ? item.summary : i === step ? '正在处理' : '',
    elapsed: i < step ? item.elapsed : undefined,
  }))
  const elapsed = items.slice(0, step).reduce((sum, item) => sum + item.elapsed, 0)
  return (
    <Card style={frame}>
      <Think
        stages={stages}
        elapsed={elapsed}
        title="资料核验"
        summary={step === 3 ? '报告已生成，附两处待核对引文。' : '仅展示任务服务公开的执行状态。'}
      />
      <Button onClick={() => advance(step === 3 ? 0 : step + 1)}>
        {step === 3 ? '重置进度' : '接收下一阶段'}
      </Button>
    </Card>
  )
}
