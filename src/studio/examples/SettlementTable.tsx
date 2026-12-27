import { useState } from 'react'
import { Clock3 } from 'lucide-react'
import { Button, Card, Table } from '../../lib/Primitives.tsx'

const projects = [
  {
    name: '播客剪辑',
    tasks: [
      { task: '粗剪', hours: 6 },
      { task: '混音', hours: 3 },
      { task: '校对', hours: 2 },
    ],
  },
  {
    name: '展览录音',
    tasks: [
      { task: '现场采集', hours: 8 },
      { task: '降噪', hours: 4 },
    ],
  },
]
const lines = projects.flatMap(({ name, tasks }) => [
  ...tasks.map(({ task, hours }) => ({ name, task, hours, subtotal: false })),
  { name, task: '小计', hours: tasks.reduce((sum, t) => sum + t.hours, 0), subtotal: true },
])

export default function SettlementTable() {
  const [project, choose] = useState('全部')
  const rows = lines.filter((line) => project === '全部' || line.name === project)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Clock3 size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>工时结算</strong>
      </div>
      <div role="group" aria-label="查看项目" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {['全部', ...projects.map((p) => p.name)].map((name) => (
          <Button
            key={name}
            aria-pressed={name === project}
            variant={name === project ? 'primary' : 'secondary'}
            onClick={() => choose(name)}
            style={{ minHeight: 30, fontSize: 13 }}
          >
            {name}
          </Button>
        ))}
      </div>
      <Table
        aria-label="工时结算"
        rows={rows}
        rowKey={(r) => r.name + r.task}
        density="compact"
        columns={[
          {
            key: 'project',
            title: '项目',
            render: (r) => (r.subtotal ? <strong>{r.name}小计</strong> : r.name),
            span: (r, i, visible) =>
              r.subtotal
                ? { colSpan: 2 }
                : { rowSpan: visible.slice(i).findIndex((line) => line.subtotal) },
            summary: () => '总工时',
          },
          { key: 'task', title: '工作项', render: (r) => r.task },
          {
            key: 'hours',
            title: '工时',
            align: 'right',
            render: (r) =>
              r.subtotal ? (
                <strong style={{ color: 'var(--yuani-primary)' }}>{r.hours} h</strong>
              ) : (
                r.hours + ' h'
              ),
            summary: (visible) =>
              visible.reduce((sum, r) => sum + (r.subtotal ? 0 : r.hours), 0) + ' h',
          },
        ]}
      />
    </Card>
  )
}
