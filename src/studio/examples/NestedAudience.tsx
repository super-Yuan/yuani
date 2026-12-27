import { useState } from 'react'
import { Users } from 'lucide-react'
import {
  Card,
  Avatar,
  Badge,
  FilterBuilder,
  compileFilter,
  Progress,
  Grid,
  type FilterGroup,
  type FilterField,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const fields: FilterField[] = [
  { key: 'tier', label: '会员等级', type: 'enum', options: ['普通', '银卡', '金卡'] },
  { key: 'visits', label: '到店次数', type: 'number' },
  { key: 'spent', label: '消费金额', type: 'number' },
  { key: 'name', label: '姓名', type: 'text' },
]
const initial: FilterGroup = {
  logic: 'and',
  rules: [
    { field: 'tier', operator: 'ne', value: '普通' },
    {
      logic: 'or',
      rules: [
        { field: 'visits', operator: 'gte', value: 8 },
        { field: 'spent', operator: 'gt', value: 1000 },
      ],
    },
  ],
}
const members = [
  { name: '方远', tier: '金卡', visits: 12, spent: 1380 },
  { name: '罗澄', tier: '银卡', visits: 8, spent: 760 },
  { name: '苏遥', tier: '普通', visits: 9, spent: 320 },
  { name: '陆川', tier: '银卡', visits: 2, spent: 1160 },
  { name: '林琳', tier: '金卡', visits: 6, spent: 920 },
  { name: '薛雨', tier: '普通', visits: 3, spent: 240 },
]
export default function NestedAudience() {
  const [group, setGroup] = useState(initial)
  const hits = members.filter(compileFilter(group, fields))
  return (
    <Card style={stack}>
      <div style={row}>
        <Users aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={heading}>会员活动邀约</strong>
        <Badge role="status" tone="primary">
          入选 {hits.length} / {members.length} 人
        </Badge>
      </div>
      <FilterBuilder aria-label="邀约条件" fields={fields} value={group} onChange={setGroup} />
      <Progress aria-label="活动覆盖率" tone="success" value={hits.length} max={members.length} />
      <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={10} animated>
        {hits.map((item) => (
          <div
            key={item.name}
            style={{ ...row, padding: 12, background: 'var(--yuani-canvas)', borderRadius: 10 }}
          >
            <Avatar name={item.name} tone={item.tier === '金卡' ? 'warning' : 'primary'} size={34} />
            <div style={{ ...stack, gap: 4 }}>
              <strong>
                {item.name} · {item.tier}
              </strong>
              <small style={{ color: 'var(--yuani-muted)' }}>
                {item.visits} 次到店 · ¥{item.spent}
              </small>
            </div>
          </div>
        ))}
        {!hits.length && <span>暂无符合条件的会员</span>}
      </Grid>
    </Card>
  )
}
