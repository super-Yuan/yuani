import { useState } from 'react'
import { AiInspector, Card, Button, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const projects = [
  {
    id: 'P-062',
    name: '服务中心改造',
    owner: '郭婷',
    date: '5 月 12 日',
    scope: '华东区',
    stage: '准备试点',
  },
  { id: 'P-087', name: '服务中心改造', owner: '薛文', date: '6 月 8 日', scope: '华南区', stage: '方案设计' },
]
export default function InspectorRecord() {
  const [index, select] = useState(0)
  const item = projects[index]
  return (
    <AiInspector
      title="项目检查器"
      context={item.name}
      recordId={item.id}
      main={
        <Card style={frame}>
          <strong>区域项目</strong>
          {projects.map((p, i) => (
            <div key={p.id} style={row}>
              <Button
                variant={index === i ? 'primary' : 'secondary'}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                {p.id}
              </Button>
              {p.name}
              <Badge>{p.scope}</Badge>
            </div>
          ))}
        </Card>
      }
      fields={[
        { label: '负责人', value: item.owner },
        { label: '区域', value: item.scope },
        { label: '期限', value: item.date },
        { label: '阶段', value: item.stage },
        { label: '复核安排', value: '每周一上午' },
        { label: '跟进人', value: item.owner },
      ]}
    />
  )
}
