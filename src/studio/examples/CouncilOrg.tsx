import { useState } from 'react'
import { Landmark, CornerLeftUp, ChevronRight } from 'lucide-react'
import { Card, Tree, Button, Badge, type TreeNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const offices = [
  { value: '会务中心', role: '总负责人', parent: '' },
  { value: '学术委员会', role: '主任', parent: '会务中心' },
  { value: '议程组', role: '议程统筹', parent: '学术委员会' },
  { value: '外联组', role: '嘉宾联络', parent: '学术委员会' },
  { value: '执行委员会', role: '执行总监', parent: '会务中心' },
  { value: '场地组', role: '场馆协调', parent: '执行委员会' },
  { value: '印务组', role: '印刷采购', parent: '执行委员会' },
]
function branches(parent: string): TreeNode[] {
  return offices
    .filter((node) => node.parent === parent)
    .map((node) => ({ value: node.value, label: node.value, children: branches(node.value) }))
}
const hierarchy = branches('')
export default function CouncilOrg() {
  const [selected, pick] = useState('场地组')
  const route: string[] = []
  let unit = offices.find((node) => node.value === selected)
  while (unit) {
    route.push(unit.value)
    const parent = unit.parent
    unit = offices.find((node) => node.value === parent)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Landmark size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={heading}>会务采购审批</strong>
        <Button variant="secondary" disabled={route.length < 2} onClick={() => pick(route[1])}>
          <CornerLeftUp size={15} aria-hidden />
          上一级
        </Button>
      </div>
      <Tree
        mode="organization"
        aria-label="申请部门"
        items={hierarchy}
        defaultExpanded={['会务中心', '学术委员会', '执行委员会']}
        value={selected}
        onChange={pick}
        description={(node) => offices.find((entry) => entry.value === node.value)?.role}
      />
      <div
        style={{ ...stack, gap: 10, padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}
        role="status"
      >
        <small style={{ color: 'var(--yuani-muted)' }}>
          {route.length - 1} 级复核 · 从申请部门逐级上报
        </small>
        <div style={row}>
          {route.map((name, i) => (
            <span key={name} style={{ ...row, gap: 6 }}>
              {!!i && <ChevronRight size={15} aria-hidden />}
              <Badge tone={i ? 'neutral' : 'primary'}>{name}</Badge>
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}
