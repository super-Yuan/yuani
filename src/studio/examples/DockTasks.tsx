import { useState } from 'react'
import { AiDock, Button, Card, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const steps = ['整理调研记录', '提炼高频需求', '生成产品简报']
export default function DockTasks() {
  const [complete, update] = useState(1)
  const done = complete === steps.length
  return (
    <AiDock
      title="研究任务"
      defaultEdge="bottom"
      context={complete + ' / ' + steps.length + ' 已完成'}
      main={
        <Card style={frame}>
          <strong>工作台体验调研</strong>
          <span role="status">{done ? '简报已就绪' : '正在处理 · ' + steps[complete]}</span>
          <div style={row}>
            <Button onClick={() => update(done ? 0 : complete + 1)}>
              {done ? '重新开始' : '完成当前任务'}
            </Button>
          </div>
        </Card>
      }
      aside={
        <div style={row}>
          {steps.map((step, i) => (
            <Badge key={step} tone={i < complete ? 'success' : i === complete ? 'primary' : 'neutral'}>
              {step} · {i < complete ? '完成' : i === complete ? '进行中' : '等待'}
            </Badge>
          ))}
        </div>
      }
    />
  )
}
