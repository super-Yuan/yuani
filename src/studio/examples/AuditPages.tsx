import { useId, useState } from 'react'
import { History } from 'lucide-react'
import { Card, Pagination, Select, Table } from '../../lib/Primitives.tsx'

const events = [
  ['16:38', '陈青', '归档评审记录'],
  ['16:25', '何舟', '添加批注'],
  ['16:18', '苏乔', '上传展示稿'],
  ['15:30', '顾言', '邀请团队成员'],
  ['14:55', '苏乔', '锁定画板'],
  ['14:39', '顾言', '新建项目'],
  ['14:07', '何舟', '发布样式库'],
  ['13:41', '陈青', '合并组件'],
  ['11:54', '顾言', '导出设计稿'],
  ['10:50', '苏乔', '移交文件'],
  ['09:42', '苏乔', '重命名文件夹'],
  ['09:15', '何舟', '创建文件夹'],
]

export default function AuditPages() {
  const id = useId()
  const [page, change] = useState(1)
  const [size, resize] = useState(3)
  const start = (page - 1) * size
  const end = Math.min(start + size, events.length)
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <History size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>活动记录</strong>
        <Select
          aria-label="每页条数"
          style={{ width: 118 }}
          value={size}
          onChange={(e) => {
            const next = Number(e.target.value)
            change(Math.floor(start / next) + 1)
            resize(next)
          }}
        >
          {[2, 3, 4].map((n) => (
            <option key={n} value={n}>
              每页 {n} 条
            </option>
          ))}
        </Select>
      </div>
      <Table
        id={id}
        aria-label="活动记录"
        rows={events.slice(start, end)}
        rowKey={(event) => event[0]}
        density="compact"
        columns={[
          { key: 'time', title: '时间', render: (event) => event[0] },
          { key: 'name', title: '成员', render: (event) => event[1] },
          { key: 'action', title: '操作', render: (event) => event[2] },
        ]}
      />
      <span role="status" style={{ fontSize: 12, textAlign: 'center', color: 'var(--yuani-muted)' }}>
        第 {start + 1}–{end} 条，共 {events.length} 条
      </span>
      <Pagination
        aria-label="活动分页"
        aria-controls={id}
        total={events.length}
        pageSize={size}
        page={page}
        onChange={change}
      />
    </Card>
  )
}
