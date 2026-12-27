import { Badge, Card, Table } from '../../lib/Primitives.tsx'
import { Layers3 } from 'lucide-react'

const projects = [
  { id: 'R21', name: '品牌视觉', team: '设计', progress: 72, owner: '张越', task: '确认插画素材的授权范围' },
  {
    id: 'R18',
    name: '工作台',
    team: '研发',
    progress: 91,
    owner: '徐泽',
    task: '回归验证窄屏布局和键盘操作',
  },
  {
    id: 'R27',
    name: '使用手册',
    team: '设计',
    progress: 48,
    owner: '安宁',
    task: '补齐数据表格的案例和示例文件',
  },
  { id: 'R33', name: '开放平台', team: '研发', progress: 55, owner: '周野', task: '同步外部开发者联调反馈' },
]
export default function TableWorkspaces() {
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Layers3 size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>项目交付清单</strong>
      </div>
      <Table
        aria-label="项目交付清单"
        rows={projects}
        rowKey={(r) => r.id}
        columnSettings
        viewManager
        reorderable
        resizable
        multiSort
        defaultSortOrders={[
          { key: 'team', direction: 'ascending' },
          { key: 'progress', direction: 'descending' },
        ]}
        renderExpanded={(row) => (
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Badge>{row.id}</Badge>
            <strong>下一步</strong>
            {row.task}
          </div>
        )}
        columns={[
          { key: 'name', title: '项目', width: 158, render: (r) => <strong>{r.name}</strong> },
          {
            key: 'team',
            title: '团队',
            width: 146,
            render: (r) => <Badge>{r.team}</Badge>,
            sort: (a, b) => a.team.localeCompare(b.team, 'zh'),
            filter: (r) => r.team,
          },
          {
            key: 'progress',
            title: '进度',
            width: 136,
            sort: (a, b) => a.progress - b.progress,
            render: (r) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{ height: 6, flex: 1, borderRadius: 5, background: 'var(--yuani-primary-soft)' }}
                >
                  <span
                    style={{
                      display: 'block',
                      height: '100%',
                      borderRadius: 5,
                      background: 'var(--yuani-primary)',
                      width: r.progress + '%',
                    }}
                  />
                </span>
                {r.progress}%
              </div>
            ),
          },
          { key: 'owner', title: '负责人', width: 118, render: (r) => r.owner, filter: (r) => r.owner },
        ]}
      />
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        点击项目旁的箭头查看待办。依次点击列标题调整排序优先级，修改列设置后保存为常用视图。
      </span>
    </Card>
  )
}
