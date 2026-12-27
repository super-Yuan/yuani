import { useState } from 'react'
import { Users } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Table } from '../../lib/Primitives.tsx'

const members = [
  { name: '林知夏', team: '设计组', color: 'var(--yuani-chart-1)' },
  { name: '顾言', team: '产品组', color: 'var(--yuani-chart-3)' },
  { name: '许舟', team: '研发组', color: 'var(--yuani-chart-2)' },
]

export default function MemberTable() {
  const [selected, select] = useState(['顾言'])
  const [editors, grant] = useState(['林知夏'])
  const all = selected.length === members.length
  const revoke = selected.length > 0 && selected.every((name) => editors.includes(name))
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      .member-name {display:flex;align-items:center;gap:8px}
      .member-name > span {width:26px; height:26px; display:grid; place-items:center; border-radius:50%}
      @container yuani-table (max-width:310px) {.member-name > span {display:none}}
    `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Users size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>成员权限</strong>
        <Badge tone="info" role="status">
          {editors.length} 人可编辑
        </Badge>
      </div>
      <Table
        aria-label="成员权限"
        rows={members}
        rowKey={(row) => row.name}
        density="compact"
        columns={[
          {
            key: 'select',
            width: 32,
            title: (
              <Checkbox
                aria-label="全选成员"
                checked={all}
                ref={(el) => {
                  if (el) el.indeterminate = selected.length > 0 && !all
                }}
                onChange={() => select(all ? [] : members.map((row) => row.name))}
              />
            ),
            render: (row) => (
              <Checkbox
                aria-label={'选择' + row.name}
                checked={selected.includes(row.name)}
                onChange={(e) =>
                  select(
                    e.target.checked ? [...selected, row.name] : selected.filter((name) => name !== row.name),
                  )
                }
              />
            ),
          },
          {
            key: 'name',
            title: '成员',
            render: (row) => (
              <span className="member-name">
                <span
                  aria-hidden
                  style={{
                    backgroundColor: 'color-mix(in srgb, ' + row.color + ' 15%, var(--yuani-surface))',
                  }}
                >
                  {row.name[0]}
                </span>
                {row.name}
              </span>
            ),
          },
          { key: 'team', title: '团队', render: (row) => row.team },
          {
            key: 'level',
            title: '权限',
            align: 'right',
            render: (row) =>
              editors.includes(row.name) ? <Badge tone="success">可编辑</Badge> : <Badge>只读</Badge>,
          },
        ]}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>已选 {selected.length} 人</span>
        <Button
          disabled={!selected.length}
          onClick={() =>
            grant(
              revoke
                ? editors.filter((name) => !selected.includes(name))
                : [...new Set([...editors, ...selected])],
            )
          }
        >
          {revoke ? '设为只读' : '允许编辑'}
        </Button>
      </div>
    </Card>
  )
}
