import { useState } from 'react'
import { Building2, Users } from 'lucide-react'
import { Badge, Button, Card, Input, Tree } from '../../lib/Primitives.tsx'

const departments = [
  {
    name: '产品中心',
    teams: [
      { name: '用户体验组', people: ['林沐', '陈嘉', '夏妍'] },
      { name: '产品策划组', people: ['顾言', '何远'] },
    ],
  },
  {
    name: '工程中心',
    teams: [
      { name: '平台研发组', people: ['许舟', '周晴', '叶宁'] },
      { name: '质量保障组', people: ['宋星', '张笙'] },
    ],
  },
]

export default function TeamTree() {
  const [query, search] = useState('')
  const [team, pick] = useState('用户体验组')
  const term = query.trim()
  const items = departments
    .map(({ name, teams }) => ({
      value: name,
      label: name,
      icon: <Building2 size={16} aria-hidden />,
      children: teams
        .filter((t) => (name + t.name + t.people.join(' ')).includes(term))
        .map((t) => ({
          value: t.name,
          label: t.name,
          icon: <Users size={16} aria-hidden />,
          people: t.people,
        })),
    }))
    .filter((d) => d.children.length)
  const group = items.find((d) => d.value === team || d.children.some((t) => t.value === team))
  const selected = group ? team : items[0]?.children[0].value
  const people = items.flatMap((d) =>
    d.children.filter((t) => d.value === selected || t.value === selected).flatMap((t) => t.people),
  )
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Users size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>组织通讯录</strong>
        <Badge tone="primary">{people.length} 位成员</Badge>
      </div>
      <Input
        aria-label="搜索组织"
        placeholder="搜索部门、团队或姓名"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {items.length ? (
        <>
          <Tree
            key={term}
            aria-label="组织架构"
            items={items}
            defaultExpanded={term || !group ? items.map((d) => d.value) : [group.value]}
            value={selected}
            onChange={pick}
          />
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              paddingTop: 14,
              borderTop: '1px solid var(--yuani-border)',
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)', marginRight: 'auto' }}>{selected}</span>
            {people.map((name) => (
              <Badge key={name} tone={term && name.includes(term) ? 'success' : 'neutral'}>
                {name}
              </Badge>
            ))}
          </div>
        </>
      ) : (
        <div role="status" style={{ display: 'grid', justifyItems: 'center', gap: 14, paddingBlock: 20 }}>
          没有匹配的团队或成员
          <Button variant="secondary" onClick={() => search('')}>
            清空搜索
          </Button>
        </div>
      )}
    </Card>
  )
}
