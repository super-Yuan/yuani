import { useState } from 'react'
import { Network, Camera, Brush, Phone } from 'lucide-react'
import { Card, Tree, Button, Avatar, type TreeNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const people: Record<string, { role: string; extension: string }> = {
  xu: { role: '工作室负责人', extension: '601' },
  lin: { role: '摄影师', extension: '614' },
  bai: { role: '剪辑师', extension: '615' },
  lu: { role: '视觉设计师', extension: '622' },
  zhou: { role: '插画师', extension: '625' },
}
const items: TreeNode[] = [
  {
    value: 'xu',
    label: '许清',
    icon: <Avatar name="许清" size={30} />,
    children: [
      {
        value: 'image',
        label: '影像组',
        icon: <Camera size={16} />,
        children: [
          { value: 'lin', label: '林禾' },
          { value: 'bai', label: '白露' },
        ],
      },
      {
        value: 'design',
        label: '设计组',
        icon: <Brush size={16} />,
        children: [
          { value: 'lu', label: '陆阳' },
          { value: 'zhou', label: '周夏' },
        ],
      },
    ],
  },
]
const full = ['xu', 'image', 'design']
export default function StudioOrg() {
  const [selected, pick] = useState('lin')
  const [expanded, open] = useState(full)
  const all = expanded.length === full.length
  const person = people[selected]
  const team = items[0].children!.find(
    (node) => node.value === selected || node.children?.some((child) => child.value === selected),
  )
  const current = [items[0], ...items[0].children!, ...(team?.children ?? [])].find(
    (node) => node.value === selected,
  )!
  return (
    <Card style={stack}>
      <div style={row}>
        <Network aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={heading}>拾光工作室</strong>
        <Button variant="secondary" onClick={() => open(all ? ['xu'] : full)}>
          {all ? '收起部门' : '全部展开'}
        </Button>
      </div>
      <Tree
        mode="organization"
        items={items}
        aria-label="工作室名录"
        value={selected}
        onChange={pick}
        expanded={expanded}
        onExpandedChange={open}
        description={(node) => people[node.value]?.role ?? '项目团队'}
      />
      <div
        style={{ ...row, padding: 14, borderRadius: 12, background: 'var(--yuani-canvas)' }}
        role="status"
      >
        <strong>{current.label}</strong>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)', marginInlineEnd: 'auto' }}>
          {person ? person.role : '团队成员'}
        </span>
        {person ? (
          <>
            <Phone size={15} aria-hidden />
            分机 {person.extension}
          </>
        ) : (
          team?.children?.map((child) => child.label).join('、')
        )}
      </div>
    </Card>
  )
}
