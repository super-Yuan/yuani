import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import {
  Card,
  Badge,
  Button,
  Progress,
  FilterBuilder,
  compileFilter,
  type FilterGroup,
  type FilterField,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const fields: FilterField[] = [
  { key: 'date', label: '活动日期', type: 'date' },
  { key: 'left', label: '余位', type: 'number' },
  { key: 'title', label: '场次名称', type: 'text' },
]
const week: FilterGroup = {
  logic: 'and',
  rules: [
    { field: 'date', operator: 'between', value: ['2026-07-06', '2026-07-12'] },
    { field: 'left', operator: 'between', value: [2, 8] },
  ],
}
const sessions = [
  { title: '手工活字排印', date: '2026-07-05', left: 4 },
  { title: '蓝晒植物标本', date: '2026-07-06', left: 2 },
  { title: '手缝线装书', date: '2026-07-08', left: 0 },
  { title: '彩色套版画', date: '2026-07-10', left: 5 },
  { title: '金属书签', date: '2026-07-12', left: 8 },
  { title: '纸浆塑形', date: '2026-07-13', left: 12 },
]
export default function BookingWindow() {
  const [group, setGroup] = useState(week)
  const hits = sessions.filter(compileFilter(group, fields))
  return (
    <Card style={stack}>
      <div style={row}>
        <CalendarDays aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={heading}>七月手作课</strong>
        <Button variant="secondary" onClick={() => setGroup(week)}>
          恢复 7 月 6–12 日
        </Button>
      </div>
      <FilterBuilder fields={fields} value={group} onChange={setGroup} maxDepth={1} />
      <div role="status" style={row}>
        <Badge tone="primary">{hits.length} 个场次</Badge>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          剩余 {hits.reduce((sum, item) => sum + item.left, 0)} 个名额
        </span>
      </div>
      {hits.map((item) => (
        <div key={item.date} style={{ ...stack, gap: 8 }}>
          <div style={row}>
            <time
              dateTime={item.date}
              style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--yuani-muted)' }}
            >
              {item.date.slice(5)}
            </time>
            <strong style={{ marginInlineEnd: 'auto' }}>{item.title}</strong>
            <Badge tone={item.left ? 'success' : 'neutral'}>
              {item.left ? '余 ' + item.left + ' / 12 席' : '已满'}
            </Badge>
          </div>
          <Progress
            value={item.left}
            max={12}
            aria-label={item.title + '余位'}
            showLabel={false}
            tone={item.left < 3 ? 'warning' : 'success'}
          />
        </div>
      ))}
      {!hits.length && <span>没有匹配场次，试试扩大日期范围。</span>}
    </Card>
  )
}
