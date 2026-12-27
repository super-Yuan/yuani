import { useState } from 'react'
import { BookOpen, RotateCcw } from 'lucide-react'
import { Card, Table, Button, Progress, Badge, Statistic } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const week = [
  { day: '周一', topic: '观鸟手记', minutes: 25 },
  { day: '周三', topic: '海边散文', minutes: 30 },
  { day: '周五', topic: '森林年鉴', minutes: 35 },
  { day: '周日', topic: '群星图鉴', minutes: 40 },
]

export default function ReadingTable() {
  const [plan, setPlan] = useState(week)
  const [version, reset] = useState(0)
  const total = plan.reduce((n, r) => n + r.minutes, 0)
  const goal = 150
  const reached = total >= goal
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>阅读计划</strong>
        <Badge tone={reached ? 'success' : 'primary'}>
          {reached ? '安排完成' : '还差 ' + (goal - total) + ' 分钟'}
        </Badge>
      </div>
      <div style={{ ...stack, gap: 12 }}>
        <Statistic
          title="本周已安排"
          value={total}
          suffix={'/ ' + goal + ' 分钟'}
          valueStyle={{ color: reached ? 'var(--yuani-success-text)' : 'var(--yuani-primary)' }}
        />
        <Progress
          aria-label="本周阅读时长安排"
          value={total}
          max={goal}
          showLabel={false}
          tone={reached ? 'success' : 'primary'}
        />
      </div>
      <Table
        mode="editable"
        key={version}
        aria-label="阅读计划"
        rows={plan}
        rowKey={(r) => r.day}
        density="compact"
        onChange={setPlan}
        columns={[
          {
            key: 'day',
            title: '日期',
            render: (r) => <strong style={{ whiteSpace: 'nowrap' }}>{r.day}</strong>,
          },
          {
            key: 'topic',
            title: '主题',
            editable: true,
            validate: (text) => (text.trim() && text.length <= 12 ? '' : '请填写 1 至 12 字主题'),
          },
          {
            key: 'minutes',
            title: '分钟',
            align: 'right',
            sort: (a, b) => a.minutes - b.minutes,
            editable: true,
            validate: (text) =>
              Number.isInteger(+text) && +text >= 5 && +text <= 180 ? '' : '请填 5 至 180 的整数',
          },
        ]}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 135px' }}>可修改主题或分钟数，按 Esc 取消。</span>
        <Button
          variant="secondary"
          onClick={() => {
            setPlan(week)
            reset(version + 1)
          }}
        >
          <RotateCcw aria-hidden size={15} />
          恢复示例
        </Button>
      </div>
    </Card>
  )
}
