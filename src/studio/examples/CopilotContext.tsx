import { useState } from 'react'
import { Copilot, Button, Card, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const records = [
  { id: 'C-145', name: '晴海设计', stage: '试用中', action: '周二邀请设计负责人体验协作批注。' },
  { id: 'C-206', name: '千帆科技', stage: '已报价', action: '周四确认采购数量与服务期限。' },
  { id: 'C-318', name: '远山书店', stage: '待回访', action: '明天下午回访首批门店的上架情况。' },
]
export default function CopilotContext() {
  const [active, select] = useState(records[0].id)
  const [saved, save] = useState<string[]>([])
  const item = records.find((x) => x.id === active)!
  const done = saved.includes(active)
  return (
    <Copilot
      title="跟进建议"
      mode="push"
      context={item.name + ' · ' + item.id}
      main={
        <Card style={frame}>
          <strong>
            客户跟进 · 已安排 {saved.length} / {records.length}
          </strong>
          {records.map((x) => (
            <div key={x.id} style={row}>
              <Button
                variant={x.id === active ? 'primary' : 'secondary'}
                aria-pressed={x.id === active}
                onClick={() => select(x.id)}
              >
                {x.name}
              </Button>
              <Badge tone={saved.includes(x.id) ? 'success' : 'neutral'}>
                {saved.includes(x.id) ? '已安排' : x.stage}
              </Badge>
            </div>
          ))}
        </Card>
      }
      aside={<div role="status">{item.action}</div>}
      footer={
        <Button
          aria-pressed={done}
          variant={done ? 'secondary' : 'primary'}
          onClick={() => save(done ? saved.filter((id) => id !== active) : [...saved, active])}
        >
          {done ? '撤销安排' : '加入跟进计划'}
        </Button>
      }
    />
  )
}
