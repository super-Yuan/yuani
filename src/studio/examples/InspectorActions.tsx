import { useState } from 'react'
import { AiInspector, Card, Button, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const requests = [
  { id: 'A-17', name: '新增导出权限' },
  { id: 'A-29', name: '创建临时账号' },
]
export default function InspectorActions() {
  const [current, select] = useState('A-17')
  const [open, toggle] = useState(true)
  const [approved, save] = useState<string[]>([])
  const entry = requests.find((x) => x.id === current)
  const done = approved.includes(current)
  return (
    <AiInspector
      title="申请复核"
      context={entry?.name}
      recordId={entry?.id}
      open={open}
      onOpenChange={toggle}
      main={
        <Card style={frame}>
          <strong>权限申请</strong>
          {requests.map((x) => (
            <div key={x.id} style={row}>
              <Button
                variant={x.id === current ? 'primary' : 'secondary'}
                onClick={() => {
                  select(x.id)
                  toggle(true)
                }}
              >
                {x.name}
              </Button>
              <Badge tone={approved.includes(x.id) ? 'success' : 'neutral'}>
                {approved.includes(x.id) ? '已复核' : '待处理'}
              </Badge>
            </div>
          ))}
          <div>
            <Button
              disabled={!entry}
              variant="secondary"
              onClick={() => {
                select('')
                toggle(false)
              }}
            >
              清空选择
            </Button>
          </div>
        </Card>
      }
      fields={
        entry
          ? [
              { label: '用途', value: '协作验收' },
              { label: '复核状态', value: done ? '已复核' : '待处理' },
            ]
          : []
      }
      aside={
        entry ? (
          <Button
            variant={done ? 'secondary' : 'primary'}
            onClick={() => save(done ? approved.filter((x) => x !== current) : [...approved, current])}
          >
            {done ? '撤回复核' : '确认已核对'}
          </Button>
        ) : (
          <span>请先选择一条申请。</span>
        )
      }
    />
  )
}
