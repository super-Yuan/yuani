import { useState } from 'react'
import { Check, ListChecks, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Table } from '../../lib/Primitives.tsx'

const projects = [
  { name: '图标规范', progress: 75 },
  { name: '组件迁移', progress: 40 },
  { name: '主题配置', progress: 90 },
]

export default function ProjectTable() {
  const [rows, update] = useState(projects)
  const done = rows.filter((row) => row.progress === 100).length

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      .project-meter {flex:1;min-width:20px; height:6px;background:var(--yuani-border);border-radius:8px;overflow:hidden}
      .project-meter > span {display:block;height:100%;border-radius:inherit;background:var(--yuani-primary)}
      @media (prefers-reduced-motion:no-preference) {
        .project-meter > span {transition: width var(--yuani-duration-slow) var(--yuani-ease-out), background-color var(--yuani-duration-base)}
      }
      @container yuani-table (max-width: 300px) {
        .project-action svg {display:none}
      }
    `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ListChecks size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>项目进度</strong>
        <Badge role="status" tone={done === rows.length ? 'success' : 'primary'}>
          已完成 {done} / {rows.length}
        </Badge>
      </div>
      <Table
        aria-label="项目进度"
        rows={rows}
        rowKey={(row) => row.name}
        density="compact"
        columns={[
          {
            key: 'name',
            title: '项目',
            render: (row) => row.name,
            sort: (a, b) => a.name.localeCompare(b.name, 'zh-CN'),
          },
          {
            key: 'progress',
            title: '进度',
            width: '40%',
            sort: (a, b) => a.progress - b.progress,
            render: (row) => (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="project-meter" aria-hidden>
                  <span
                    style={{
                      width: row.progress + '%',
                      backgroundColor: row.progress === 100 ? 'var(--yuani-success)' : undefined,
                    }}
                  />
                </span>
                <span style={{ width: 38, textAlign: 'right' }}>{row.progress}%</span>
              </div>
            ),
          },
          {
            key: 'change',
            title: '操作',
            align: 'right',
            render: (row) => {
              const isDone = row.progress === 100
              const action = isDone ? '撤回' : '完成'
              const Icon = isDone ? RotateCcw : Check
              return (
                <Button
                  variant="secondary"
                  className="project-action"
                  aria-label={action + row.name}
                  style={{ fontSize: 13, minHeight: 32, padding: '4px 8px', gap: 4, whiteSpace: 'nowrap' }}
                  onClick={() =>
                    update(
                      rows.map((item) =>
                        item !== row
                          ? item
                          : isDone
                            ? projects.find((p) => p.name === row.name)!
                            : { ...row, progress: 100 },
                      ),
                    )
                  }
                >
                  <Icon size={14} aria-hidden />
                  {action}
                </Button>
              )
            },
          },
        ]}
      />
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>点击表头排序，第三次恢复原序。</span>
    </Card>
  )
}
