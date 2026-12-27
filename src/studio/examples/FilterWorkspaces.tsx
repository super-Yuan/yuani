import { useState } from 'react'
import {
  Card,
  Badge,
  FilterBuilder,
  compileFilter,
  type FilterField,
  type FilterGroup,
} from '../../lib/Primitives.tsx'

const fields: FilterField[] = [
  { key: 'stage', label: '当前阶段', type: 'enum', options: ['评审', '联调', '上线'] },
  { key: 'issues', label: '缺陷数', type: 'number' },
]
const tasks = [
  { name: '资源中心', stage: '评审', issues: 0 },
  { name: '消息服务', stage: '联调', issues: 6 },
  { name: '工单系统', stage: '联调', issues: 2 },
  { name: '标签管理', stage: '上线', issues: 0 },
]
const initial: FilterGroup = { logic: 'and', rules: [] }
const presets: { name: string; value: FilterGroup }[] = [
  { name: '待评审', value: { logic: 'and', rules: [{ field: 'stage', operator: 'eq', value: '评审' }] } },
  {
    name: '重点排查',
    value: {
      logic: 'and',
      rules: [
        { field: 'stage', operator: 'eq', value: '联调' },
        { field: 'issues', operator: 'gte', value: 5 },
      ],
    },
  },
]
export default function FilterWorkspaces() {
  const [views, store] = useState(presets)
  const [group, edit] = useState(initial)
  const matches = tasks.filter(compileFilter(group, fields))
  return (
    <Card style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong style={{ fontSize: 16 }}>版本追踪 · {views.length} 个常用视图</strong>
      <FilterBuilder fields={fields} value={group} onChange={edit} viewManager={{ views, onChange: store }} />
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span role="status">当前匹配 {matches.length} 项</span>
        {matches.map((item) => (
          <Badge key={item.name}>
            {item.name} · {item.issues}
          </Badge>
        ))}
      </div>
      <small style={{ color: 'var(--yuani-muted)' }}>
        切换至重点排查，调整缺陷数阈值后另存。此示例仅在当前页面保留视图。
      </small>
    </Card>
  )
}
