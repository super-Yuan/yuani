import { useState } from 'react'
import {
  Badge,
  Card,
  FilterBuilder,
  Segmented,
  compileFilter,
  type FilterField,
  type FilterGroup,
} from '../../lib/Primitives.tsx'

const fields: FilterField[] = [
  { key: 'actual', label: '实际工时', type: 'number' },
  { key: 'estimate', label: '计划工时', type: 'number' },
  { key: 'due', label: '交付日', type: 'date' },
  { key: 'assignee', label: '负责人', type: 'text' },
]
const initial: FilterGroup = {
  logic: 'and',
  rules: [
    { field: 'actual', operator: 'gt', value: { field: 'estimate' } },
    { field: 'due', operator: 'lte', value: { relative: 7 } },
    { field: 'assignee', operator: 'eq', value: { variable: '当前成员' } },
  ],
}
function date(offset: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
    .toISOString()
    .slice(0, 10)
}
const tasks = [
  { name: '入门引导', actual: 14, estimate: 12, due: date(2), assignee: '林夏' },
  { name: '素材导出', actual: 18, estimate: 14, due: date(5), assignee: '梁辰' },
  { name: '联合验收', actual: 10, estimate: 8, due: date(11), assignee: '林夏' },
  { name: '可用性测试', actual: 6, estimate: 12, due: date(1), assignee: '梁辰' },
]
export default function FilterOperands() {
  const [group, setGroup] = useState(initial)
  const [owner, setOwner] = useState('林夏')
  const variables = { 当前成员: owner }
  const matches = tasks.filter(compileFilter(group, fields, { variables }))
  const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={row}>
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>交付风险监测</strong>
        <span>当前成员</span>
        <Segmented
          aria-label="当前成员"
          value={owner}
          onChange={setOwner}
          options={[
            { value: '林夏', label: '林夏' },
            { value: '梁辰', label: '梁辰' },
          ]}
        />
      </div>
      <FilterBuilder fields={fields} value={group} variables={variables} onChange={setGroup} />
      <strong role="status">需跟进 · {matches.length} 项</strong>
      {matches.map((task) => (
        <div key={task.name} style={row}>
          <Badge>{task.assignee}</Badge>
          <strong style={{ marginInlineEnd: 'auto' }}>{task.name}</strong>
          <span>交付 {task.due}</span>
          <Badge tone="warning">
            {task.actual} / {task.estimate} 小时
          </Badge>
        </div>
      ))}
    </Card>
  )
}
